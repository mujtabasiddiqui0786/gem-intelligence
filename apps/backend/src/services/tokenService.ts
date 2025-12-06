import jwt from "jsonwebtoken";
import { authConfig } from "../config/auth.js";
import { env } from "../config/env.js";
import { AuthTokens } from "@gem/shared";
import { UserRole } from "@gem/shared";

export const issueTokens = (userId: string, orgId: string, role: UserRole): AuthTokens => {
  const payload = { userId, orgId, role };
  const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: authConfig.accessTokenTtlSec });
  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: authConfig.refreshTokenTtlSec });
  return { accessToken, refreshToken };
};

export const verifyRefreshToken = (token: string) => jwt.verify(token, env.JWT_REFRESH_SECRET) as { userId: string; orgId: string; role: UserRole };

