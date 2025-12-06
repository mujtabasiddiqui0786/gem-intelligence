import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { prisma } from "../../config/prisma.js";
import { notFound } from "../../utils/errors.js";

const router = Router();

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const { q, state, page = 1, limit = 20 } = req.query as any;
    const where: any = {};
    if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }];
    if (state) where.state = { contains: state, mode: "insensitive" };
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      prisma.buyer.findMany({ where, skip, take: Number(limit), orderBy: { name: "asc" } }),
      prisma.buyer.count({ where })
    ]);
    res.json({ success: true, data: { items, page: Number(page), limit: Number(limit), total } });
  })
);

router.get(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const buyer = await prisma.buyer.findUnique({
      where: { id: req.params.id },
      include: { stats: true }
    });
    if (!buyer) throw notFound("Buyer not found");
    const recentTenders = await prisma.tender.findMany({
      where: { buyerId: buyer.id },
      orderBy: { publishDate: "desc" },
      take: 10
    });
    res.json({ success: true, data: { buyer, stats: buyer.stats, recentTenders } });
  })
);

export default router;

