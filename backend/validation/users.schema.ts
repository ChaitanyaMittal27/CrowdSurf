import Joi from "joi";

export const createUserSchema = Joi.object({
  username: Joi.string().trim().max(50).required(),
  email: Joi.string().trim().lowercase().email().max(255).required(),
  // bcrypt (and bcryptjs) silently ignores/truncates bytes beyond 72 -
  // capping here means what the user typed is actually what gets hashed.
  password: Joi.string().min(8).max(72).required(),
  firstName: Joi.string().trim().max(50).optional(),
  lastName: Joi.string().trim().max(50).optional(),
  displayName: Joi.string().trim().max(100).optional(),
});