import Joi from "joi";

export const createTicketSchema = Joi.object({
  eventId: Joi.string().uuid().required(),
  userId: Joi.string().uuid().allow(null).optional(),
});

// NOTE: deliberately NOT derived via createTicketSchema.fork(...).min(1).
// PATCH /api/tickets/:id isn't a generic partial-field update - it's a
// single-purpose "claim this ticket" endpoint, and userId is the only field
// the handler ever reads from the body (it never accepts eventId). Forking
// createTicketSchema's keys to optional + .min(1) would let a request
// satisfy validation by sending an unrelated field (e.g. { eventId }) while
// omitting userId entirely, which combined with removing the handler's old
// manual "userId is required" check would silently break ticket claiming.
// Keeping userId required here preserves the current, correct behavior.
export const patchTicketSchema = Joi.object({
  userId: Joi.string().uuid().required(),
});