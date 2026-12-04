import { PrismaClient, Prisma, Role, Permissions } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.UserCreateInput[] = [
  {
    email: "admin@saloonleo.lk",
    firstName: "Admin",
    lastName: "User",
    password: "$2b$12$Bt8mwpj/vo20Of23nkTH2OKQu9/aJ9mMAn.qHApF2hbbDhdW4G5ae", // unhashed password : 33333333
    role: Role.ADMIN,
    permissions: [Permissions.ALL],
  }
];

export async function main() {
  for (const u of userData) {
    await prisma.user.create({ data: u });
  }
}

main();