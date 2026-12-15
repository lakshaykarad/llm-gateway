import 'dotenv/config';
import {prismaPostgres, defaultClientConfig }from '@prisma/ppg';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
}

export const ppg = prismaPostgres(
    defaultClientConfig(databaseUrl)  
);
