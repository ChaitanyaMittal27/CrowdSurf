/**
 * File initially created 2026-07-08 by @aubinspitzer
 * 
 * This is the main entry point for the ExpressJS Backend.
 * App logic moved to app.ts 2026-07-29
 */
import app from "./app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`server started on port ${PORT}`);
});
