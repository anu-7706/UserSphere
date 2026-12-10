require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const email = (process.env.ADMIN_EMAIL || "admin@usersphere.com").toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) {
      console.log("Admin already exists:", email);
    } else {
      const password = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@12345", 12);
      await User.create({ name: process.env.ADMIN_NAME || "UserSphere Admin", email, password, role: "admin" });
      console.log("Admin created:", email);
      console.log("Use the ADMIN_PASSWORD value from your .env file to sign in.");
    }
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
