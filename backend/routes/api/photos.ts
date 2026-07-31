/**
 * For handling photo upload by event attendees, and serving photos for viewing.
 */
import express, { type Response, type Request } from "express";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";
import path from "node:path";
import multer, { diskStorage } from "multer";
import { url } from "node:inspector";
import { isEventLeader } from "../../services/eventMembership.js";
import type {
  PhotoCreateManyAndReturnArgs,
  PhotoCreateManyInput,
} from "../../app/generated/prisma/models.js";

const router = express.Router();

// https://expressjs.com/en/resources/middleware/multer
const allowedMIME = ["image/jpeg", "image/png", "image/avif", "image/webp"];
const multerOpts: multer.Options = {
  storage: diskStorage({ destination: "uploads/" }),
  limits: {
    fileSize: 10 * 1000 * 1000, //10 MB in bytes
    fields: 0, //num of text fields
    files: 20, //max num of files
    fieldNestingDepth: 1,
  },
  fileFilter(req, file, callback) {
    if (allowedMIME.includes(file.mimetype)) {
      callback(null, true); //accept the file
    } else {
      callback(null, false); //reject the file
    }
  },
};
const upload = multer(multerOpts).array("photos", 20);

const publicPhotoSelect = {
  id: true,
  url: true,
  coordAggX: true,
  coordAggY: true,
  createdAt: true,
  ticketId: true,
  eventId: true,
  averageGuessLocation: {
    select: { coordAvgX: true, coordAvgY: true },
  },
} satisfies Prisma.PhotoSelect;

const createPhotoSelect = {
  id: true,
  url: true,
  coordAggX: true,
  coordAggY: true,
  createdAt: true,
  ticketId: true,
  eventId: true,
} satisfies Prisma.PhotoSelect;
/**
 * @openapi
 *   /photos:
 *     get:
 *       summary: Lists photos, optionally filtered by event.
 *       responses:
 *         200:
 *           description: "returns an array of photo objects"
 */
//use ?eventId=<id> to filter by event
router.get("/", async (req: Request, res: Response) => {
  let query: Prisma.PhotoFindManyArgs = {
    select: publicPhotoSelect,
    orderBy: { createdAt: "asc" },
  };

  const eventId = String(req.query.eventId || "");
  if (eventId) query = { ...query, where: { eventId: eventId } };

  const photos = await db.photo.findMany(query);
  res.json(photos);
});

/**
 * @openapi
 *   /photos/{id}:
 *     get:
 *       summary: Serves a single photo file by id.
 *       responses:
 *         200:
 *           description: "returns the photo image file"
 *         404:
 *           description: "photo not found"
 *         500:
 *           description: "failed to read photo file"
 */
router.get("/:id", async (req: Request, res: Response) => {
  const photoId = String(req.params.id);

  const photo = await db.photo.findUnique({
    where: { id: photoId },
    select: {
      id: true,
      url: true,
    },
  });

  if (!photo) {
    res.status(404).json({ error: "Photo not found" });
    return;
  }

  try {
    res.sendFile(path.join(process.cwd() + `/uploads/${photo.url}`));
  } catch (err) {
    res.status(500).json({ error: "Failed to read photo file" });
    throw err;
  }
});

/**
 * @openapi
 *   /photos/{eventId}:
 *     post:
 *       summary: Uploads photos to an event.
 *       responses:
 *         200:
 *           description: "returns the created photo objects"
 *         400:
 *           description: "no photos uploaded"
 *         403:
 *           description: "no event id provided"
 */
// Intentionally NOT wrapped with the Joi validate() middleware: eventId
// comes from the route param and ticketId from the query string, and
// multer is configured with `fields: 0` (see multerOpts above), so req.body
// is always {} for this route by the time this handler runs. There is
// nothing in the body for a schema to validate - file shape/size/count is
// already enforced by multer's fileFilter/limits.
router.post("/:eventId", upload, async (req: Request, res: Response) => {
  const eventId = String(req.params.eventId || "");
  if (!eventId) {
    return res.status(403).json({ error: "No event ID provided" });
  }

  const ticketId = String(req.query.ticketId || "") || null;

  if (ticketId) {
    const ticket = await db.ticket.findUnique({
      where: { id: ticketId },
      select: { eventId: true },
    });
    if (!ticket || ticket.eventId !== eventId) {
      return res.status(400).json({ error: "ticketId is not valid for this event" });
    }
  } else if (!req.user || !(await isEventLeader(eventId, req.user.sub))) {
    return res.status(401).json({
      error: "A valid ticketId is required, or you must be an organizer of this event",
    });
  }

  const files = req.files as Express.Multer.File[];
  if (!files || files.length === 0) {
    return res.status(400).json({ error: "No photos uploaded." });
  }

  const dbQueue: PhotoCreateManyInput[] = new Array<PhotoCreateManyInput>();
  files.forEach((file) => {
    const data: PhotoCreateManyInput = {
      url: file.filename,
      eventId: eventId,
      ticketId: ticketId,
    };
    dbQueue.push(data);
  });
  const uploads = await db.photo.createManyAndReturn({
    data: dbQueue,
    select: createPhotoSelect,
  });
  res.json(uploads.map((p) => ({ ...p, averageGuessLocation: null })));
});

export default router;
