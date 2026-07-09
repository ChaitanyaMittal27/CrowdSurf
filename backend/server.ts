/**
 * File initially created 2026-07-08 by @aubinspitzer
 * 
 * This is the main entry point for the ExpressJS Backend.
 */

import express from 'express';
import dotenv from 'dotenv';

dotenv.config();
const app = express();

const PORT = process.env.PORT || 3000;

/**
 * Start Server
 */
app.listen(PORT, () => {
    console.log(`server started on port ${PORT}`);
});