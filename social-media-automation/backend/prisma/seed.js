import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

const demoPassword = process.env.DEMO_PASSWORD || "Demo@123";
const passwordHash = await bcrypt.hash(demoPassword, 12);

await prisma.user.upsert({
  where: { email: "demo@socialpilot.ai" },
  update: {},
  create: {
    name: "Demo User",
    email: "demo@socialpilot.ai",
    passwordHash,
  },
});

await prisma.$disconnect();
console.log("Demo user ready: demo@socialpilot.ai");
