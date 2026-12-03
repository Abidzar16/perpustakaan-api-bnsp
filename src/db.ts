import { PrismaClient } from "@prisma/client";

// Memakai DATABASE_URL = app_user (hak minimum).
export const prisma = new PrismaClient();
