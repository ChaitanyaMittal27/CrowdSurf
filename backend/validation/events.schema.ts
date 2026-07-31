import Joi from "joi";

// Allowed values documented in schema.prisma's comments for these fields -
// the DB columns themselves are plain VarChar with no CHECK constraint.
const PRIVACY_LEVELS = ["public", "private", "view-only"];
const JOIN_METHODS = ["code", "approval", "ticket"];

export const createEventSchema = Joi.object({
  creatorId: Joi.string().uuid().optional(),
  title: Joi.string().max(100).required(),
  description: Joi.string().optional(),
  // Joi.date() coerces the validated value into a native Date instance.
  // The route handlers pass this straight into `new Date(startTime)`, and
  // `new Date(<Date instance>)` is a valid, equivalent no-op, so the
  // coercion is safe for the existing downstream code.
  startTime: Joi.date().required(),
  endTime: Joi.date().required(),
  privacyLevel: Joi.string()
    .valid(...PRIVACY_LEVELS)
    .optional(),
  joinMethods: Joi.array()
    .items(Joi.string().valid(...JOIN_METHODS))
    .optional(),
  inviteCode: Joi.string().max(20).optional(),
});

// All fields optional for a partial update, but at least one must be present.
//
// NOTE: this intentionally does NOT validate endTime > startTime. On a PATCH
// a caller may legally send only one of the two fields, and Joi only ever
// sees the request body - not the row currently stored in the DB. Enforcing
// that invariant against a partial update requires fetching the existing
// record inside the route handler; that check is not implemented here.
export const patchEventSchema = createEventSchema
  .fork(
    [
      "creatorId",
      "title",
      "description",
      "startTime",
      "endTime",
      "privacyLevel",
      "joinMethods",
      "inviteCode"
    ],
    (schema) => schema.optional(),
  )
  .min(1);