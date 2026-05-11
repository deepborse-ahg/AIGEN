import mongoose from "mongoose";

const verificationSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending"
    },
    aadhaarLast4: { type: String },
    idProofUrl: { type: String },
    notes: { type: String },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date }
  },
  { _id: false }
);

const earningSchema = new mongoose.Schema(
  {
    currency: { type: String, default: "INR" },
    lifetime: { type: Number, default: 0 },
    pending: { type: Number, default: 0 }
  },
  { _id: false }
);

const technicianSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    name: { type: String, required: true },
    profilePhotoUrl: { type: String },
    phone: { type: String },
    specialty: { type: String, default: "General Service" },
    skills: [{ type: String }],
    category: { type: String, default: "General Service" },
    serviceCategories: [{ type: String }],
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    completedJobs: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    liveStatus: {
      type: String,
      enum: ["offline", "online", "busy"],
      default: "offline"
    },
    distanceKm: { type: Number, default: 0 },
    priceRange: { type: String, default: "₹200 - ₹1000" },
    serviceRadiusKm: { type: Number, default: 15 },
    basePriceAmount: { type: Number, default: 0 },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    description: { type: String },
    location: {
      lat: Number,
      lng: Number,
      city: { type: String },
      addressLine: { type: String },
      pincode: { type: String },
      geoPoint: {
        type: {
          type: String,
          enum: ["Point"],
          default: "Point"
        },
        coordinates: {
          type: [Number],
          default: [0, 0]
        }
      }
    },
    verification: verificationSchema,
    earnings: earningSchema
  },
  { timestamps: true }
);

technicianSchema.pre("save", function syncLegacyAndNormalizedFields(next) {
  if (!this.serviceCategories || this.serviceCategories.length === 0) {
    this.serviceCategories = [this.category].filter(Boolean);
  } else if (this.category && !this.serviceCategories.includes(this.category)) {
    this.serviceCategories.unshift(this.category);
  }

  if (this.location?.lat !== undefined && this.location?.lng !== undefined) {
    this.location.geoPoint = {
      type: "Point",
      coordinates: [Number(this.location.lng), Number(this.location.lat)]
    };
  }

  if (!this.status && this.verification?.status) {
    if (this.verification.status === "approved") {
      this.status = "approved";
    } else if (this.verification.status === "rejected") {
      this.status = "rejected";
    } else {
      this.status = "pending";
    }
  }

  next();
});

technicianSchema.index({ status: 1, category: 1 });
technicianSchema.index({ "verification.status": 1 });
technicianSchema.index({ isAvailable: 1, rating: -1 });
technicianSchema.index({ "location.geoPoint": "2dsphere" });

export const Technician =
  mongoose.models.Technician || mongoose.model("Technician", technicianSchema);
