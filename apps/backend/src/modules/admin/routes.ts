import { Router } from "express";
import { authenticate, requireServiceToken } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/errors.js";
import { UploadStatus } from "@gem/shared";

const router = Router();

router.post(
  "/tenders/ingest",
  requireServiceToken,
  asyncHandler(async (req, res) => {
    const items = Array.isArray(req.body) ? req.body : [];
    if (!items.length) throw new AppError("No tenders provided", 400);
    const created = [];
    for (const item of items) {
      const tender = await prisma.tender.upsert({
        where: { source_externalId: { source: item.source, externalId: item.externalId } },
        update: { ...item },
        create: { ...item }
      });
      created.push(tender);
    }
    res.json({ success: true, data: { count: created.length } });
  })
);

router.post(
  "/tenders/:id/reindex",
  requireServiceToken,
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: { reindexed: true } });
  })
);

router.post(
  "/internal/uploads/:id/parsed",
  requireServiceToken,
  asyncHandler(async (req, res) => {
    const uploadId = req.params.id;
    const upload = await prisma.orgUpload.findUnique({ where: { id: uploadId } });
    if (!upload) throw new AppError("Upload not found", 404);

    const orders = (req.body as any)?.orders || [];
    if (Array.isArray(orders) && orders.length) {
      for (const o of orders) {
        await prisma.orgOrder.create({
          data: {
            orgId: upload.orgId,
            buyerId: o.buyerId || null,
            tenderId: o.tenderId || null,
            orderRef: o.orderRef || `ORD-${Date.now()}`,
            orderDate: o.orderDate ? new Date(o.orderDate) : new Date(),
            orderAmount: Number(o.orderAmount) || 0,
            itemDescription: o.itemDescription || null,
            status: o.status || "ONGOING"
          }
        });
      }
    }

    await prisma.orgUpload.update({
      where: { id: uploadId },
      data: { status: UploadStatus.PROCESSED, errorMessage: null }
    });
    res.json({ success: true, data: { updated: true } });
  })
);

router.get(
  "/internal/digest/:orgId",
  requireServiceToken,
  asyncHandler(async (req, res) => {
    const orgId = req.params.orgId;
    const tenders = await prisma.tender.findMany({ take: 5, orderBy: { publishDate: "desc" } });
    res.json({ success: true, data: { orgId, tenders } });
  })
);

export default router;

