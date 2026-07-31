import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { ObjectSchema } from "joi";

// Generic with `any` defaults (rather than fixing the signature to the
// plain `Request`/`Response` types) so this middleware doesn't collapse
// Express's route-param literal inference (e.g. `req.params.id: string`
// from a "/:id" path) down to the generic ParamsDictionary shape when it
// sits in front of a route's typed handler in the same router.METHOD(...)
// call. The implementation below is still written against the concrete
// Request/Response/NextFunction types - only the exported signature is
// widened, via a cast, so callers keep their own route's param typing.
export function validate<
  P = any,
  ResBody = any,
  ReqBody = any,
  ReqQuery = any,
>(schema: ObjectSchema): RequestHandler<P, ResBody, ReqBody, ReqQuery> {
  const handler = (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      res.status(400).json({
        error: "Validation failed",
        details: error.details.map((d) => ({
          field: d.path.join("."),
          message: d.message,
        })),
      });
      return;
    }

    req.body = value;
    next();
  };

  return handler as RequestHandler<P, ResBody, ReqBody, ReqQuery>;
}