import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import { connectDatabase } from "../config/db.js";
import { Booking } from "../models/Booking.js";
import { Chat } from "../models/Chat.js";
import { Technician } from "../models/Technician.js";
import { User } from "../models/User.js";
import { buildTimelineEntry } from "../utils/bookingLifecycle.js";

dotenv.config();

function requireEnv(name) {
  if (!process.env[name]) {
    throw new Error(`${name} is required to run the seed script`);
  }

  return process.env[name];
}

async function seed() {
  await connectDatabase();

  await Promise.all([
    Chat.deleteMany({}),
    Booking.deleteMany({}),
    Technician.deleteMany({}),
    User.deleteMany({})
  ]);

  const password = await bcrypt.hash(requireEnv("SEED_DEFAULT_PASSWORD"), 10);

  const [user, technicianUser, admin] = await User.create([
    {
      name: requireEnv("SEED_USER_NAME"),
      email: requireEnv("SEED_USER_EMAIL"),
      password,
      role: "user",
      address: "Nashik Road, Nashik, Maharashtra"
    },
    {
      name: requireEnv("SEED_TECHNICIAN_NAME"),
      email: requireEnv("SEED_TECHNICIAN_EMAIL"),
      password,
      role: "technician"
    },
    {
      name: requireEnv("SEED_ADMIN_NAME"),
      email: requireEnv("SEED_ADMIN_EMAIL"),
      password,
      role: "admin"
    }
  ]);

  const technician = await Technician.create({
    userId: technicianUser._id,
    name: requireEnv("SEED_TECHNICIAN_NAME"),
    specialty: "Leak repair, Fixture replacement, Pressure diagnostics",
    category: "Plumbing Repair",
    rating: 4.9,
    experience: 9,
    distanceKm: 1.8,
    priceRange: "₹700 - ₹2200",
    currency: "INR",
    status: "approved",
    location: { lat: 40.6782, lng: -73.9442 },
    description:
      "Jordan specializes in leak detection, fixture repair, and rapid-response plumbing issues for apartments and family homes."
  });

  const booking = await Booking.create({
    technicianId: technician._id,
    customerId: user._id,
    customerName: user.name,
    address: user.address,
    problem: "Kitchen sink is leaking underneath and water pressure dropped significantly.",
    category: "Plumbing Repair",
    estimatedRange: technician.priceRange,
    finalPrice: "₹1500",
    finalPriceAmount: 1500,
    status: "negotiating",
    scheduledFor: "Today, 5:30 PM",
    timeline: [buildTimelineEntry("pending"), buildTimelineEntry("negotiating")]
  });

  await Chat.create({
    bookingId: booking._id,
    messages: [
      {
        senderRole: "technician",
        senderId: technicianUser._id,
        text: "I reviewed the issue and I can be there this evening.",
        timestamp: new Date()
      }
    ]
  });

  console.log("Seed complete");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
