import "dotenv/config";
import { prismaPostgres, defaultClientConfig } from "@prisma/ppg";

const ppg = prismaPostgres(defaultClientConfig(process.env.DATABASE_URL));
const rows = await ppg.sql`SELECT 1 AS ok`.collect();
console.log("Connected:", rows);