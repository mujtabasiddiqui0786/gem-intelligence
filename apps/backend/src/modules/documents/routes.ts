import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { generateChecklist, generateDocuments } from "../../services/documentGenerator.js";

const router = Router();

router.post(
  "/tenders/:id/checklist",
  authenticate,
  asyncHandler(async (req, res) => {
    const checklist = generateChecklist(req.params.id);
    res.json({ success: true, data: checklist });
  })
);

router.post(
  "/tenders/:id/generate",
  authenticate,
  asyncHandler(async (req, res) => {
    const doc = generateDocuments(req.params.id);
    res.json({ success: true, data: doc });
  })
);

router.get(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: { documentId: req.params.id, status: "READY", url: `https://example.com/documents/${req.params.id}` } });
  })
);

export default router;

