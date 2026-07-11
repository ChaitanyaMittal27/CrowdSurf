/**
 * File initially created 2026-07-08 by @aubinspitzer
 * 
 * This is the main entry point for the ExpressJS Backend.
 */

import express from 'express';
import dotenv from 'dotenv';
import { db } from './services/db.js';

dotenv.config();
const app = express();

const PORT = process.env.PORT || 3000;

/**
 * Start Server
 */
db.$connect()
    .then(() => console.log('database connected'))
    .catch((err) => {
        console.error('database connection failed', err);
        process.exit(1);
    });

app.listen(PORT, () => {
    console.log(`server started on port ${PORT}`);
});