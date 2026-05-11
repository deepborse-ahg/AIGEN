import crypto from "crypto";

import { env } from "../config/env.js";

const handoffStore = new Map();
const ttlMs = env.HANDOFF_CODE_TTL_SECONDS * 1000;

function pruneExpiredCodes() {
  const now = Date.now();
  for (const [code, record] of handoffStore.entries()) {
    if (record.expiresAt <= now) {
      handoffStore.delete(code);
    }
  }
}

setInterval(pruneExpiredCodes, ttlMs).unref();

export function createAuthHandoffCode(payload) {
  pruneExpiredCodes();
  const code = crypto.randomBytes(32).toString("hex");
  const expiresAt = Date.now() + ttlMs;

  handoffStore.set(code, {
    ...payload,
    expiresAt,
    used: false
  });

  return {
    code,
    expiresAt
  };
}

export function consumeAuthHandoffCode(code, targetApp) {
  pruneExpiredCodes();

  const record = handoffStore.get(code);
  if (!record) {
    return { ok: false, reason: "invalid" };
  }

  if (record.used) {
    return { ok: false, reason: "used" };
  }

  if (record.expiresAt <= Date.now()) {
    handoffStore.delete(code);
    return { ok: false, reason: "expired" };
  }

  if (record.targetApp !== targetApp) {
    return { ok: false, reason: "target_mismatch" };
  }

  record.used = true;
  handoffStore.delete(code);

  return {
    ok: true,
    record
  };
}
