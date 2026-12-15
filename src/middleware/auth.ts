import type {NextFunction, Request, Response}from 'express';
import crypto from 'node:crypto';
import {ppg} from '../db/db.ts';
import type { ApiKey } from '../shared/types.ts';

export async function auth(req : Request, res : Response, next : NextFunction) {

    const header = req.headers.authorization; // Validates api key & blocks requests if user hit limit 
    if (!header?.startsWith('Bearer ')) {
        res.status(401).json({error : 'Missing API key'});
        return;
    }
 
    const rawKey = header.slice(7).trim();
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

    const rows = await ppg.sql`
    SELECT id, name, key_hash, token_limit, tokens_used, total_cost
    FROM api_keys
    WHERE key_hash = ${keyHash}
    LIMIT 1
    `.collect();
    
    const apiKey = rows[0] as unknown as ApiKey | undefined;

    if (!apiKey) {
        res.status(401).json({error : 'Invalid API key'});
        return;
    }

    res.locals.apiKey = apiKey; // pass the api key to next fun so we don't need to query 2 times on db
    next();

}

