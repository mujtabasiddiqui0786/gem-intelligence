import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";
import { AppError } from "../utils/errors.js";

type Location = "body" | "query" | "params";

export const validate =
  (schema: ZodSchema, location: Location = "body") =>
  (req: Request, _res: Response, next: NextFunction) => {
    const data = req[location];
    const result = schema.safeParse(data);
    if (!result.success) {
      return next(new AppError("Validation error", 422, "VALIDATION_ERROR"));
    }
    (req as any)[location] = result.data;
    next();
  };

