import Joi from "joi";

export const createLikeSchema = Joi.object({
  ticketId: Joi.string().uuid().required(),
  photoId: Joi.string().uuid().required(),
});