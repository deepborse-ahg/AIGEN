import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import { connectDatabase } from "../src/config/db.js";
import { Booking } from "../src/models/Booking.js";
import { Chat } from "../src/models/Chat.js";
import { Review } from "../src/models/Review.js";
import { Technician } from "../src/models/Technician.js";
import { User } from "../src/models/User.js";
import { buildTimelineEntry } from "../src/utils/bookingLifecycle.js";

dotenv.config();

const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? "DemoPass123!";
const DEMO_ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD ?? "deep";

async function resetCollections() {
  await Promise.all([
    Review.deleteMany({}),
    Chat.deleteMany({}),
    Booking.deleteMany({}),
    Technician.deleteMany({}),
    User.deleteMany({})
  ]);
}

async function run() {
  await connectDatabase();
  await resetCollections();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const adminPasswordHash = await bcrypt.hash(DEMO_ADMIN_PASSWORD, 10);
  const users = await User.create([
    { name: "Deep", email: "deep@genserv.demo", password: adminPasswordHash, role: "admin" },
    { name: "Demo Customer", email: "user@genserv.demo", password: passwordHash, role: "user", address: "12 Demo Street" },
    { name: "Riya Electric", email: "tech1@genserv.demo", password: passwordHash, role: "technician" },
    { name: "Aman Plumbing", email: "tech2@genserv.demo", password: passwordHash, role: "technician" },
    { name: "Karan Cooling", email: "tech3@genserv.demo", password: passwordHash, role: "technician" },
    { name: "Neha Carpentry", email: "tech4@genserv.demo", password: passwordHash, role: "technician" },
    { name: "Vikram Handyman", email: "tech5@genserv.demo", password: passwordHash, role: "technician" }
  ]);

  const byEmail = Object.fromEntries(users.map((user) => [user.email, user]));
  const technicians = await Technician.create([
    {
      userId: byEmail["tech1@genserv.demo"]._id,
      name: "Riya Electric",
      specialty: "Home electrical repairs",
      skills: ["Wiring", "Switchboard", "Breakers"],
      category: "Electrical",
      serviceCategories: ["Electrical"],
      status: "approved",
      verification: { status: "approved", aadhaarLast4: "1122", idProofUrl: "https://example.com/id-riya.png" },
      rating: 4.7,
      ratingCount: 2,
      completedJobs: 8,
      isAvailable: true,
      liveStatus: "online",
      distanceKm: 2.2,
      priceRange: "Rs.500 - Rs.1500",
      location: { city: "Bengaluru", pincode: "560001", lat: 12.9716, lng: 77.5946 }
    },
    {
      userId: byEmail["tech2@genserv.demo"]._id,
      name: "Aman Plumbing",
      specialty: "Leak and drainage fixes",
      skills: ["Leak detection", "Drain cleanup"],
      category: "Plumbing Repair",
      serviceCategories: ["Plumbing Repair"],
      status: "approved",
      verification: { status: "approved", aadhaarLast4: "3344", idProofUrl: "https://example.com/id-aman.png" },
      rating: 4.9,
      ratingCount: 1,
      completedJobs: 13,
      isAvailable: true,
      liveStatus: "offline",
      distanceKm: 3.8,
      priceRange: "Rs.700 - Rs.1800",
      location: { city: "Bengaluru", pincode: "560095", lat: 12.9352, lng: 77.6245 }
    },
    {
      userId: byEmail["tech3@genserv.demo"]._id,
      name: "Karan Cooling",
      specialty: "AC and refrigerator services",
      skills: ["AC repair", "Refrigerator", "Appliance diagnostics"],
      category: "Appliance Repair",
      serviceCategories: ["Appliance Repair"],
      status: "approved",
      verification: { status: "approved", aadhaarLast4: "5566", idProofUrl: "https://example.com/id-karan.png" },
      rating: 4.6,
      ratingCount: 3,
      completedJobs: 11,
      isAvailable: true,
      liveStatus: "online",
      distanceKm: 4.1,
      priceRange: "Rs.900 - Rs.2500",
      location: { city: "Bengaluru", pincode: "560078", lat: 12.9081, lng: 77.6476 }
    },
    {
      userId: byEmail["tech4@genserv.demo"]._id,
      name: "Neha Carpentry",
      specialty: "Furniture and woodwork fixes",
      skills: ["Carpentry", "Furniture assembly", "Door alignment"],
      category: "General Service",
      serviceCategories: ["General Service"],
      status: "approved",
      verification: { status: "approved", aadhaarLast4: "7788", idProofUrl: "https://example.com/id-neha.png" },
      rating: 4.5,
      ratingCount: 5,
      completedJobs: 20,
      isAvailable: true,
      liveStatus: "busy",
      distanceKm: 5.3,
      priceRange: "Rs.600 - Rs.2000",
      location: { city: "Bengaluru", pincode: "560043", lat: 13.0146, lng: 77.6512 }
    },
    {
      userId: byEmail["tech5@genserv.demo"]._id,
      name: "Vikram Handyman",
      specialty: "General home maintenance",
      skills: ["Handyman", "Minor plumbing", "Minor electrical"],
      category: "General Service",
      serviceCategories: ["General Service", "Plumbing Repair", "Electrical"],
      status: "approved",
      verification: { status: "approved", aadhaarLast4: "9900", idProofUrl: "https://example.com/id-vikram.png" },
      rating: 4.4,
      ratingCount: 4,
      completedJobs: 17,
      isAvailable: true,
      liveStatus: "online",
      distanceKm: 2.9,
      priceRange: "Rs.500 - Rs.1600",
      location: { city: "Bengaluru", pincode: "560066", lat: 12.9875, lng: 77.7372 }
    }
  ]);

  const techByName = Object.fromEntries(technicians.map((tech) => [tech.name, tech]));
  const booking = await Booking.create({
    technicianId: techByName["Aman Plumbing"]._id,
    customerId: byEmail["user@genserv.demo"]._id,
    customerName: "Demo Customer",
    address: "12 Demo Street",
    problem: "Sink leakage with low pressure in kitchen.",
    category: "Plumbing Repair",
    estimatedRange: "Rs.700 - Rs.1800",
    status: "completed",
    finalPrice: "Rs.1200",
    finalPriceAmount: 1200,
    timeline: [
      buildTimelineEntry("pending"),
      buildTimelineEntry("negotiating"),
      buildTimelineEntry("accepted"),
      buildTimelineEntry("on_the_way"),
      buildTimelineEntry("arrived"),
      buildTimelineEntry("in_progress"),
      buildTimelineEntry("completed")
    ]
  });

  await Chat.create({
    bookingId: booking._id,
    participants: [byEmail["user@genserv.demo"]._id, byEmail["tech2@genserv.demo"]._id],
    messages: [
      { senderRole: "user", senderId: byEmail["user@genserv.demo"]._id, text: "Please come ASAP." },
      { senderRole: "technician", senderId: byEmail["tech2@genserv.demo"]._id, text: "On my way, ETA 20 mins." }
    ]
  });

  await Review.create({
    bookingId: booking._id,
    technicianId: techByName["Aman Plumbing"]._id,
    rating: 5,
    comment: "Quick and clean repair."
  });

  console.log("Demo data seeded.");
  console.log("Admin password:", DEMO_ADMIN_PASSWORD);
  console.log("User/Technician password:", DEMO_PASSWORD);
  console.log("Admin:", "deep@genserv.demo");
  console.log("User:", "user@genserv.demo");
  console.log(
    "Technicians:",
    "tech1@genserv.demo",
    "tech2@genserv.demo",
    "tech3@genserv.demo",
    "tech4@genserv.demo",
    "tech5@genserv.demo"
  );
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
