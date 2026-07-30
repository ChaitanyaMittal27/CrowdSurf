import express, { type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { db } from './services/db.js';
import apiRouter from './routes/api.js';
import swaggerUI from "swagger-ui-express";
import spec from './scripts/export-openapi.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(spec));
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

const middleware = (req, res, next) => {
    const jwt = req.cookies["jwt"];

    if( verify(jwt)) {
        next();
    } else {
        res.status(401).json({ error: "Unauthorized" })
    }
};

app.get("/api", middleware, (req, res) => {
    
})

/**
 * Start Server
 */
db.$connect()
    .then(() => console.log('database connected'))
    .catch((err) => {
        console.error('database connection failed', err);
        process.exit(1);
    });

export default app;