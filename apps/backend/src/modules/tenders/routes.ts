import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { prisma } from "../../config/prisma.js";
import { tenderFilterSchema } from "@gem/shared";
import { validate } from "../../middleware/validate.js";
import { computeTenderScore } from "../../services/tenderScoring.js";
import { queues } from "../../config/queue.js";
import { AppError, notFound } from "../../utils/errors.js";
import { TenderDecision } from "@gem/shared";

const router = Router();

router.get(
  "/",
  authenticate,
  validate(tenderFilterSchema, "query"),
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, ...filters } = req.query as any;
    const where: any = {};
    if (filters.q) where.OR = [{ title: { contains: filters.q, mode: "insensitive" } }, { description: { contains: filters.q, mode: "insensitive" } }];
    if (filters.categoryCode) where.categoryCode = filters.categoryCode;
    if (filters.location) where.location = { contains: filters.location, mode: "insensitive" };
    if (filters.buyerId) where.buyerId = filters.buyerId;
    if (filters.status) where.status = filters.status;
    if (filters.closingBefore) where.bidEndDate = { lte: new Date(filters.closingBefore) };
    if (filters.minValue || filters.maxValue) {
      where.estimatedValue = {};
      if (filters.minValue) where.estimatedValue.gte = Number(filters.minValue);
      if (filters.maxValue) where.estimatedValue.lte = Number(filters.maxValue);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [itemsRaw, total] = await Promise.all([
      prisma.tender.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { publishDate: "desc" },
        include: {
          aiAnalysis: {
            select: { summary: true }
          },
          orgScores: {
            where: { orgId: req.user!.orgId },
            take: 1
          }
        }
      }),
      prisma.tender.count({ where })
    ]);

    const items = itemsRaw.map((t) => ({
      ...t,
      aiSummary: t.aiAnalysis?.summary ?? null,
      orgScore: t.orgScores[0] || null,
      orgScores: undefined,
      aiAnalysis: undefined
    }));

    res.json({ success: true, data: { items, page: Number(page), limit: Number(limit), total } });
  })
);

router.get(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const tender = await prisma.tender.findUnique({
      where: { id: req.params.id },
      include: {
        aiAnalysis: true,
        buyer: true
      }
    });
    if (!tender) throw notFound("Tender not found");
    const orgScore = await prisma.orgTenderScore.findUnique({
      where: { orgId_tenderId: { orgId: req.user!.orgId, tenderId: tender.id } }
    });
    res.json({ success: true, data: { tender, orgScore, aiAnalysis: tender.aiAnalysis, buyer: tender.buyer } });
  })
);

router.post(
  "/:id/analyse",
  authenticate,
  asyncHandler(async (req, res) => {
    const tenderId = req.params.id;
    const tender = await prisma.tender.findUnique({ where: { id: tenderId } });
    if (!tender) throw notFound("Tender not found");
    await queues.tenderAnalysis.add(tenderId, { tenderId });
    res.status(202).json({ success: true, data: { queued: true } });
  })
);

router.post(
  "/:id/score",
  authenticate,
  asyncHandler(async (req, res) => {
    const tenderId = req.params.id;
    const tender = await prisma.tender.findUnique({ where: { id: tenderId } });
    if (!tender) throw notFound("Tender not found");
    const profile = await prisma.vendorProfile.findUnique({ where: { orgId: req.user!.orgId } });
    const result = computeTenderScore({ tender, vendorProfile: profile });
    const stored = await prisma.orgTenderScore.upsert({
      where: { orgId_tenderId: { orgId: req.user!.orgId, tenderId } },
      update: { ...result },
      create: {
        orgId: req.user!.orgId,
        tenderId,
        decision: TenderDecision.UNDECIDED,
        isStarred: false,
        notes: null,
        ...result
      }
    });
    res.json({ success: true, data: stored });
  })
);

router.get(
  "/:id/score",
  authenticate,
  asyncHandler(async (req, res) => {
    const score = await prisma.orgTenderScore.findUnique({
      where: { orgId_tenderId: { orgId: req.user!.orgId, tenderId: req.params.id } }
    });
    if (!score) throw notFound("Score not found");
    res.json({ success: true, data: score });
  })
);

router.patch(
  "/:id/decision",
  authenticate,
  asyncHandler(async (req, res) => {
    const { decision, notes, isStarred } = req.body as any;
    const allowed = new Set(Object.values(TenderDecision));
    if (decision && !allowed.has(decision)) throw new AppError("Invalid decision", 400);
    const updated = await prisma.orgTenderScore.upsert({
      where: { orgId_tenderId: { orgId: req.user!.orgId, tenderId: req.params.id } },
      update: { decision, notes, isStarred },
      create: {
        orgId: req.user!.orgId,
        tenderId: req.params.id,
        suitabilityScore: 0,
        profitabilityScore: 0,
        fitReason: "Pending scoring",
        decision: decision || TenderDecision.UNDECIDED,
        isStarred: Boolean(isStarred),
        notes: notes || null
      }
    });
    res.json({ success: true, data: updated });
  })
);

export default router;

