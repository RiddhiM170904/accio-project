import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../src/config/database.js";

const email = process.env.ADMIN_EMAIL?.toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");

const passwordHash = await bcrypt.hash(password, 12);
await prisma.user.upsert({
  where: { email },
  update: { role: "ADMIN", passwordHash },
  create: { name: "Krikbuzz Admin", email, passwordHash, role: "ADMIN" }
});
console.log("Admin account initialized");
await prisma.$disconnect();
