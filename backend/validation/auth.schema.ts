import Joi from "joi";

export const registerSchema = Joi.object({
  // .trim() (with the default `convert: true`) trims the value as part of
  // validation, so a whitespace-only name/username can't slip past
  // .min(1)/.max(...) as if it were non-empty.
  name: Joi.string().trim().min(1).required(),
  username: Joi.string().trim().max(50).required(),
  email: Joi.string().trim().lowercase().email().max(255).required(),
  // bcrypt (and bcryptjs) silently ignores/truncates bytes beyond 72 -
  // capping here means what the user typed is actually what gets hashed.
  password: Joi.string().min(8).max(72).required(),
  accountType: Joi.string()
    .valid("person", "organization")
    .default("person"),
});

export const loginSchema = Joi.object({
  identifier: Joi.string().trim().required(),
  password: Joi.string().required(),
});