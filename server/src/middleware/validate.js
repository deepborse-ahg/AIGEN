import mongoose from "mongoose";
import { z } from "zod";

import { AppError } from "../utils/AppError.js";
import { bookingStatuses } from "../utils/bookingLifecycle.js";

const nonEmptyString = (fieldName) =>
  z
    .string({ required_error: `${fieldName} is required` })
    .trim()
    .min(1, `${fieldName} is required`);

const objectIdSchema = z
  .string()
  .trim()
  .refine((value) => mongoose.Types.ObjectId.isValid(value), "Invalid object id");

export const schemas = {
  register: z.object({
    name: nonEmptyString("name").max(120),
    email: z.string().trim().toLowerCase().email("Invalid email"),
    password: z.string().min(8, "password must be at least 8 characters"),
    address: z.string().trim().max(240).optional()
  }),
  registerTechnician: z.object({
    name: nonEmptyString("name").max(120),
    email: z.string().trim().toLowerCase().email("Invalid email"),
    password: z.string().min(8, "password must be at least 8 characters"),
    phone: nonEmptyString("phone").max(30),
    skills: z.array(z.string()).optional(),
    serviceCategories: z.array(z.string()).optional(),
    experience: z.coerce.number().min(0).max(60),
    city: nonEmptyString("city"),
    pincode: nonEmptyString("pincode"),
    aadhaarLast4: z.string().trim().optional(),
    idProofUrl: z.string().trim().optional(),
    profilePhotoUrl: z.string().trim().optional()
  }),
  login: z.object({
    email: z.string().trim().toLowerCase().email("Invalid email"),
    password: nonEmptyString("password"),
    rememberMe: z.boolean().optional()
  }),
  googleLogin: z.object({
    idToken: nonEmptyString("idToken")
  }),
  refreshSession: z.object({
    refreshToken: nonEmptyString("refreshToken")
  }),
  logout: z.object({
    refreshToken: z.string().trim().optional(),
    allSessions: z.boolean().optional()
  }),
  forgotPassword: z.object({
    email: z.string().trim().toLowerCase().email("Invalid email")
  }),
  resetPassword: z.object({
    token: nonEmptyString("token").min(16),
    password: z.string().min(8, "password must be at least 8 characters")
  }),
  authHandoffExchange: z.object({
    code: z.string().trim().min(32, "Invalid handoff code"),
    targetApp: z.enum(["user", "technician", "admin"])
  }),
  aiAnalyze: z.object({
    problemText: nonEmptyString("problemText").max(2000)
  }),
  createBooking: z.object({
    technicianId: objectIdSchema,
    customerName: nonEmptyString("customerName").max(120),
    address: nonEmptyString("address").max(240),
    problem: nonEmptyString("problem").max(2000),
    category: z.string().trim().max(80).optional()
  }),
  updateBookingStatusByUser: z.object({
    status: z.enum(["accepted", "cancelled", "disputed"]),
    finalPriceAmount: z.coerce.number().nonnegative().optional(),
    description: z.string().trim().max(500).optional(),
    cancellationReason: z.string().trim().max(300).optional(),
    disputeReason: z.string().trim().max(300).optional()
  }),
  updateBookingStatus: z.object({
    status: z.enum(bookingStatuses).optional(),
    finalPrice: z.string().trim().max(40).optional(),
    finalPriceAmount: z.coerce.number().nonnegative().optional(),
    description: z.string().trim().max(500).optional()
  }),
  requestDecision: z.object({
    decision: z.enum(["accept", "reject"]),
    finalPrice: z.string().trim().max(40).optional()
  }),
  technicianJobStatus: z.object({
    status: z.enum(["accepted", "on_the_way", "arrived", "in_progress", "completed", "disputed"]),
    finalPrice: z.string().trim().max(40).optional(),
    finalPriceAmount: z.coerce.number().nonnegative().optional(),
    description: z.string().trim().max(500).optional()
  }),
  technicianModerationStatus: z.object({
    status: z.enum(["approved", "rejected", "pending", "suspended"]),
    note: z.string().trim().max(300).optional()
  }),
  technicianProfileUpdate: z.object({
    name: z.string().trim().max(120).optional(),
    phone: z.string().trim().max(30).optional(),
    profilePhotoUrl: z.string().trim().url().optional(),
    skills: z.array(nonEmptyString("skill")).optional(),
    serviceCategories: z.array(nonEmptyString("service category")).optional(),
    specialty: z.string().trim().max(200).optional(),
    description: z.string().trim().max(1000).optional(),
    experience: z.coerce.number().min(0).max(60).optional(),
    isAvailable: z.boolean().optional(),
    liveStatus: z.enum(["offline", "online", "busy"]).optional(),
    city: z.string().trim().max(120).optional(),
    addressLine: z.string().trim().max(240).optional(),
    pincode: z.string().trim().max(20).optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    serviceRadiusKm: z.coerce.number().positive().max(100).optional(),
    basePriceAmount: z.coerce.number().nonnegative().optional()
  }),
  availabilitySlot: z.object({
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date()
  }),
  publicTechnicianFilters: z.object({
    category: z.string().trim().optional(),
    service: z.string().trim().optional(),
    isAvailable: z
      .string()
      .optional()
      .transform((value) => (value === undefined ? undefined : value === "true")),
    sortBy: z.enum(["rating", "distance", "completedJobs"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    maxDistanceKm: z.coerce.number().positive().max(100).optional()
  }),
  chatMessage: z.object({
    text: nonEmptyString("text").max(2000)
  }),
  createReview: z.object({
    rating: z.coerce.number().min(1).max(5),
    comment: z.string().trim().max(1200).optional()
  }),
  chatHistoryQuery: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50)
  }),
  aiChat: z.object({
    message: nonEmptyString("message").max(2000),
    history: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().max(2000)
        })
      )
      .max(20)
      .optional()
  }),
  objectIdParam: (paramName = "id") =>
    z.object({
      [paramName]: objectIdSchema
    })
};

function buildValidationMiddleware(source, schema) {
  return (request, response, next) => {
    const result = schema.safeParse(request[source]);
    if (!result.success) {
      return next(
        new AppError("Validation failed", 400, {
          code: "VALIDATION_ERROR",
          details: result.error.flatten()
        })
      );
    }

    request[source] = result.data;
    next();
  };
}

export function validateBody(schema) {
  return buildValidationMiddleware("body", schema);
}

export function validateParams(schema) {
  return buildValidationMiddleware("params", schema);
}

export function validateQuery(schema) {
  return buildValidationMiddleware("query", schema);
}

export function requireBodyFields(fields) {
  const shape = fields.reduce((accumulator, field) => {
    accumulator[field] = nonEmptyString(field);
    return accumulator;
  }, {});

  return validateBody(z.object(shape));
}

export function validateBookingStatus(request, response, next) {
  return validateBody(schemas.updateBookingStatus)(request, response, next);
}

export function validateDecision(request, response, next) {
  return validateBody(schemas.requestDecision)(request, response, next);
}

export function validateTechnicianReviewStatus(request, response, next) {
  return validateBody(schemas.technicianJobStatus)(request, response, next);
}

export function validateTechnicianModerationStatus(request, response, next) {
  return validateBody(schemas.technicianModerationStatus)(request, response, next);
}

export function validateObjectIdParam(paramName = "id") {
  return validateParams(schemas.objectIdParam(paramName));
}
