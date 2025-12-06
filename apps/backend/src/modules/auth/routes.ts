import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../config/prisma.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { issueTokens, verifyRefreshToken } from "../../services/tokenService.js";
import { loginSchema, registerSchema } from "@gem/shared";
import { validate } from "../../middleware/validate.js";
import { AppError, unauthorized } from "../../utils/errors.js";
import { UserRole, PlanTier } from "@gem/shared";

const setRefreshCookie = (res: any, refreshToken: string) => {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: false, // set true behind HTTPS/proxy
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

const router = Router();

router.post(
  "/register",
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { email, password, name, organisationName, role } = req.body as any;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new AppError("Email already registered", 400);

    const org = await prisma.organisation.create({
      data: {
        name: organisationName,
        plan: PlanTier.FREE,
        users: {
          create: {
            email,
            name,
            role: (role as UserRole) || UserRole.OWNER,
            passwordHash: await bcrypt.hash(password, 10)
          }
        }
      },
      include: { users: true }
    });
    const user = org.users[0];
    const tokens = issueTokens(user.id, org.id, user.role as unknown as UserRole);
    setRefreshCookie(res, tokens.refreshToken);
    res.json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name, role: user.role, orgId: user.orgId },
        org,
        tokens: { accessToken: tokens.accessToken }
      }
    });
  })
);

router.post(
  "/login",
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as any;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw unauthorized("Invalid credentials");
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw unauthorized("Invalid credentials");
    const tokens = issueTokens(user.id, user.orgId, user.role as unknown as UserRole);
    setRefreshCookie(res, tokens.refreshToken);
    res.json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name, role: user.role, orgId: user.orgId },
        tokens: { accessToken: tokens.accessToken }
      }
    });
  })
);

router.post(
  "/refresh",
  asyncHandler(async (req, res) => {
    const token =
      (req.cookies && req.cookies.refreshToken) ||
      (req.body as any)?.refreshToken ||
      (typeof req.headers["x-refresh-token"] === "string" ? req.headers["x-refresh-token"] : null);
    if (!token || typeof token !== "string") throw unauthorized("Missing refresh token");
    try {
      const payload = verifyRefreshToken(token);
      const tokens = issueTokens(payload.userId, payload.orgId, payload.role);
      setRefreshCookie(res, tokens.refreshToken);
      res.json({ success: true, data: { accessToken: tokens.accessToken } });
    } catch {
      throw unauthorized("Invalid or expired refresh token");
    }
  })
);

router.post(
  "/logout",
  asyncHandler(async (_req, res) => {
    res.clearCookie("refreshToken", { httpOnly: true, sameSite: "lax", secure: false });
    res.json({ success: true, data: { message: "Logged out" } });
  })
);

export default router;

