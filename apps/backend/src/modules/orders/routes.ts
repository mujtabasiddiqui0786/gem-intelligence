import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { prisma } from "../../config/prisma.js";

const router = Router();

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const { status, buyerId, tenderId, dateFrom, dateTo, page = 1, limit = 20 } = req.query as any;
    const where: any = { orgId: req.user!.orgId };
    if (status) where.status = status;
    if (buyerId) where.buyerId = buyerId;
    if (tenderId) where.tenderId = tenderId;
    if (dateFrom || dateTo) {
      where.orderDate = {};
      if (dateFrom) where.orderDate.gte = new Date(dateFrom);
      if (dateTo) where.orderDate.lte = new Date(dateTo);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      prisma.orgOrder.findMany({ where, skip, take: Number(limit), orderBy: { orderDate: "desc" } }),
      prisma.orgOrder.count({ where })
    ]);
    res.json({ success: true, data: { items, page: Number(page), limit: Number(limit), total } });
  })
);

router.get(
  "/analytics/overview",
  authenticate,
  asyncHandler(async (req, res) => {
    const orgId = req.user!.orgId;
    const orders = await prisma.orgOrder.findMany({ where: { orgId } });
    const totalOrders = orders.length;
    const completedOrders = orders.filter((o) => o.status === "COMPLETED").length;
    const ongoing = orders.filter((o) => o.status === "ONGOING").length;
    const totalOrderValue = orders.reduce((sum, o) => sum + (o.orderAmount || 0), 0);
    const avgOrderValue = totalOrders ? totalOrderValue / totalOrders : 0;

    const now = new Date();
    const last12MonthsOrderSeries = Array.from({ length: 12 }).map((_, idx) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (11 - idx), 1);
      const monthLabel = date.toLocaleString("default", { month: "short" });
      const value = orders
        .filter((o) => o.orderDate.getFullYear() === date.getFullYear() && o.orderDate.getMonth() === date.getMonth())
        .reduce((sum, o) => sum + (o.orderAmount || 0), 0);
      return { month: `${monthLabel} ${date.getFullYear()}`, totalValue: value };
    });

    res.json({
      success: true,
      data: {
        totalOrders,
        totalOrderValue,
        completedOrders,
        ongoing,
        avgOrderValue,
        last12MonthsOrderSeries
      }
    });
  })
);

export default router;

