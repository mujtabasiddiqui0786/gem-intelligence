import { Request } from "express";
import { UserRole } from "@gem/shared";

export interface AuthUser {
  userId: string;
  orgId: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

