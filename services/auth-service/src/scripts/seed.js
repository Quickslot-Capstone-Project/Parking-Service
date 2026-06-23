const bcrypt = require("bcryptjs");
const { insertUsersIfEmpty } = require("../models/User");

const ensureSeedUsers = async () => {
  if (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_USER_PASSWORD) {
    console.warn("Auth seed skipped: seed passwords are not configured");
    return;
  }

  const adminPassword = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD, 10);
  const userPassword = await bcrypt.hash(process.env.SEED_USER_PASSWORD, 10);

  const created = await insertUsersIfEmpty([
    {
      name: "System Admin",
      email: (process.env.SEED_ADMIN_EMAIL || "admin@parking.com").toLowerCase(),
      password: adminPassword,
      role: "admin",
    },
    {
      name: "Parking User",
      email: (process.env.SEED_USER_EMAIL || "user@parking.com").toLowerCase(),
      password: userPassword,
      role: "user",
    },
  ]);

  if (created) {
    console.log("Auth seed users created");
  }
};

module.exports = { ensureSeedUsers };

