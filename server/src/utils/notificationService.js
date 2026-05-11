import { Notification } from "../models/Notification.js";
import { emitToUser } from "./socket.js";

export async function createNotification({
  userId,
  type,
  title,
  body,
  entityId,
  entityType,
  metadata = {}
}) {
  const notification = await Notification.create({
    userId,
    type,
    title,
    body,
    entityId,
    entityType,
    metadata
  });

  const payload = {
    id: notification._id.toString(),
    type: notification.type,
    title: notification.title,
    body: notification.body,
    entityId: notification.entityId?.toString() ?? null,
    entityType: notification.entityType ?? null,
    metadata: notification.metadata ?? {},
    isRead: notification.isRead,
    createdAt: notification.createdAt
  };

  emitToUser(userId.toString(), "notification:new", payload);
  return payload;
}
