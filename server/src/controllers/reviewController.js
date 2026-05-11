import { Booking } from "../models/Booking.js";
import { Review } from "../models/Review.js";
import { Technician } from "../models/Technician.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { emitToUser } from "../utils/socket.js";

async function recalculateTechnicianRating(technicianId) {
  const summary = await Review.aggregate([
    { $match: { technicianId } },
    {
      $group: {
        _id: "$technicianId",
        avgRating: { $avg: "$rating" },
        ratingCount: { $sum: 1 }
      }
    }
  ]);

  const avgRating = Number(summary[0]?.avgRating ?? 0);
  const ratingCount = Number(summary[0]?.ratingCount ?? 0);
  await Technician.findByIdAndUpdate(technicianId, { rating: avgRating, ratingCount });
  return { avgRating, ratingCount };
}

export const createReview = asyncHandler(async (request, response) => {
  const booking = await Booking.findById(request.params.bookingId).populate("technicianId");
  if (!booking) throw new AppError("Booking not found", 404);
  if (booking.customerId.toString() !== request.user.id) throw new AppError("Access denied", 403);
  if (booking.status !== "completed") throw new AppError("Only completed bookings can be reviewed", 400);

  const existing = await Review.findOne({ bookingId: booking._id });
  if (existing) throw new AppError("Review already submitted for this booking", 409);

  const review = await Review.create({
    bookingId: booking._id,
    technicianId: booking.technicianId._id,
    rating: request.body.rating,
    comment: request.body.comment?.trim()
  });

  const aggregate = await recalculateTechnicianRating(booking.technicianId._id);
  if (booking.technicianId?.userId) {
    emitToUser(booking.technicianId.userId.toString(), "technician:rating-updated", {
      technicianId: booking.technicianId._id.toString(),
      rating: aggregate.avgRating,
      ratingCount: aggregate.ratingCount
    });
  }

  sendSuccess(
    response,
    {
      id: review._id.toString(),
      bookingId: booking._id.toString(),
      technicianId: booking.technicianId._id.toString(),
      rating: review.rating,
      comment: review.comment ?? "",
      createdAt: review.createdAt
    },
    "Review submitted",
    201
  );
});

export const getTechnicianReviews = asyncHandler(async (request, response) => {
  const reviews = await Review.find({ technicianId: request.params.technicianId })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("bookingId");

  sendSuccess(
    response,
    reviews.map((review) => ({
      id: review._id.toString(),
      bookingId: review.bookingId?._id?.toString() ?? review.bookingId?.toString(),
      rating: review.rating,
      comment: review.comment ?? "",
      createdAt: review.createdAt
    }))
  );
});
