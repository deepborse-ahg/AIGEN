import { Technician } from "../models/Technician.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { serializeTechnician } from "../utils/serializers.js";
import { AppError } from "../utils/AppError.js";

function buildPublicTechnicianFilter(query) {
  const filter = {
    status: "approved",
    "verification.status": "approved"
  };

  const category = query.category ?? query.service;
  if (category?.trim()) {
    filter.$or = [
      { category: category.trim() },
      { serviceCategories: { $in: [category.trim()] } }
    ];
  }

  if (query.isAvailable !== undefined) {
    filter.isAvailable = query.isAvailable;
  }

  if (query.lat !== undefined && query.lng !== undefined) {
    filter["location.geoPoint"] = {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [Number(query.lng), Number(query.lat)]
        },
        ...(query.maxDistanceKm ? { $maxDistance: Number(query.maxDistanceKm) * 1000 } : {})
      }
    };
  }

  return filter;
}

export const getPublicTechnicians = asyncHandler(async (request, response) => {
  const query = request.query ?? {};
  const limit = Number(query.limit ?? 12);
  const page = Number(query.page ?? 1);
  const skip = (page - 1) * limit;

  const filter = buildPublicTechnicianFilter(query);
  const sort =
    query.sortBy === "completedJobs"
      ? { completedJobs: -1, rating: -1 }
      : query.sortBy === "distance"
        ? { "location.geoPoint": 1 }
        : { rating: -1, completedJobs: -1 };

  const technicians = await Technician.find(filter).sort(sort).skip(skip).limit(limit);

  sendSuccess(response, technicians.map(serializeTechnician));
});

export const getPublicTechnicianById = asyncHandler(async (request, response) => {
  const technician = await Technician.findOne({
    _id: request.params.id,
    status: "approved",
    "verification.status": "approved"
  });

  if (!technician) {
    throw new AppError("Technician not found", 404);
  }

  sendSuccess(response, serializeTechnician(technician));
});
