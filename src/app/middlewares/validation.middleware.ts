/**
 * Generic request validation middlewares based on Zod schemas.
 */
import type { RequestHandler } from "express";
import type { z, ZodSchema } from "zod";

export type ValidatedQueryLocals<TQuery> = {
  validatedQuery: TQuery;
};

export type ValidatedBodyLocals<TBody> = {
  validatedBody: TBody;
};

export function validateBody(schema: ZodSchema): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(result.error);
    res.locals.validatedBody = result.data;
    return next();
  };
}

export function validateQuery<TSchema extends ZodSchema>(
  schema: TSchema
): RequestHandler<any, any, any, any, ValidatedQueryLocals<z.infer<TSchema>>> {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) return next(result.error);
    _res.locals.validatedQuery = result.data;
    return next();
  };
}
