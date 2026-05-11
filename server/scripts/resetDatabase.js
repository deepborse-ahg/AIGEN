import dotenv from "dotenv";

import { connectDatabase } from "../src/config/db.js";
import { Booking } from "../src/models/Booking.js";
import { Chat } from "../src/models/Chat.js";
import { Review } from "../src/models/Review.js";
import { Technician } from "../src/models/Technician.js";
import { User } from "../src/models/User.js";

dotenv.config();

async function run() {
  await connectDatabase();
  await Promise.all([
    Review.deleteMany({}),
    Chat.deleteMany({}),
    Booking.deleteMany({}),
    Technician.deleteMany({}),
    User.deleteMany({})
  ]);
  console.log("Database reset complete.");
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
