import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { prisma } from "../../config/prisma.js";
import { NotificationChannel, NotificationType } from "@gem/shared";
import { queueNotification } from "../../services/notificationService.js";

const router = Router();

router.get(
  "/alerts/config",
  authenticate,
  asyncHandler(async (req, res) => {
    const org = await prisma.organisation.findUnique({ where: { id: req.user!.orgId } });
    res.json({ success: true, data: org?.alertConfig || {} });
  })
);

router.put(
  "/alerts/config",
  authenticate,
  asyncHandler(async (req, res) => {
    const updated = await prisma.organisation.update({
      where: { id: req.user!.orgId },
      data: { alertConfig: req.body }
    });
    res.json({ success: true, data: updated.alertConfig || {} });
  })
);

router.get(
  "/notifications",
  authenticate,
  asyncHandler(async (req, res) => {
    const items = await prisma.notification.findMany({
      where: { orgId: req.user!.orgId },
      orderBy: { createdAt: "desc" },
      take: 50
    });
    res.json({ success: true, data: items });
  })
);

export default router;

