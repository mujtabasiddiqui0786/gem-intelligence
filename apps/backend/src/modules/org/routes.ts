import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { prisma } from "../../config/prisma.js";

const router = Router();

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const orgId = req.user!.orgId;
    const org = await prisma.organisation.findUnique({ where: { id: orgId } });
    res.json({ success: true, data: org });
  })
);

router.put(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const orgId = req.user!.orgId;
    const org = await prisma.organisation.update({
      where: { id: orgId },
      data: req.body
    });
    res.json({ success: true, data: org });
  })
);

router.get(
  "/profile",
  authenticate,
  asyncHandler(async (req, res) => {
    const orgId = req.user!.orgId;
    const profile = await prisma.vendorProfile.findUnique({ where: { orgId } });
    res.json({ success: true, data: profile });
  })
);

router.put(
  "/profile",
  authenticate,
  asyncHandler(async (req, res) => {
    const orgId = req.user!.orgId;
    const profile = await prisma.vendorProfile.upsert({
      where: { orgId },
      update: req.body,
      create: { ...req.body, orgId }
    });
    res.json({ success: true, data: profile });
  })
);

export default router;

