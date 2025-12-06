import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AuthenticatedRequest, AuthUser } from "../types/context.js";
import { unauthorized, forbidden } from "../utils/errors.js";
import { UserRole } from "@gem/shared";

const extractToken = (req: AuthenticatedRequest): string | null => {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    return header.slice("Bearer ".length);
  }
  return null;
};

export const authenticate = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const token = extractToken(req);
  if (!token) {
    return next(unauthorized());
  }
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthUser;
    req.user = payload;
    return next();
  } catch {
    return next(unauthorized());
  }
};

export const requireRole = (roles: UserRole[]) => (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  if (!req.user) return next(unauthorized());
  if (!roles.includes(req.user.role)) return next(forbidden());
  return next();
};

export const requireServiceToken = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const token = req.headers["x-service-token"];
  if (token !== env.SERVICE_TOKEN) {
    return next(unauthorized("Invalid service token"));
  }
  return next();
};

