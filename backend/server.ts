/**
 * File initially created 2026-07-08 by @aubinspitzer
 * 
 * This is the main entry point for the ExpressJS Backend.
 */

import express, { type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { db } from './services/db.js';
import apiRouter from './routes/api.js';

dotenv.config();
const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api', apiRouter);
app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Route not found' });
});
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        next(err);
        return;
    }

    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
});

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
