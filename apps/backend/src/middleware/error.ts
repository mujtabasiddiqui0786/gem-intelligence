import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/errors.js";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ success: false, error: err.message, code: err.code });
  }
  console.error(err);
  return res.status(500).json({ success: false, error: "Internal server error" });
};

