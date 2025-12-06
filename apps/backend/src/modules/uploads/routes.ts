import { Router } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { authenticate } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { prisma } from "../../config/prisma.js";
import { UploadFileType, UploadStatus } from "@gem/shared";
import { AppError, notFound } from "../../utils/errors.js";
import { env } from "../../config/env.js";
import { queues } from "../../config/queue.js";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dest = path.join(env.FILE_STORAGE_PATH);
    fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${file.originalname}`);
  }
});

const upload = multer({ storage });

const router = Router();

router.post(
  "/",
  authenticate,
  upload.single("file"),
  asyncHandler(async (req, res) => {
    const { fileType } = req.body as any;
    if (!Object.values(UploadFileType).includes(fileType)) throw new AppError("Invalid fileType", 400);
    if (!req.file) throw new AppError("File missing", 400);
    const record = await prisma.orgUpload.create({
      data: {
        orgId: req.user!.orgId,
        userId: req.user!.userId,
        fileName: req.file.originalname,
        fileType,
        storagePath: req.file.path,
        status: UploadStatus.UPLOADED
      }
    });
    await queues.uploadParsing.add(record.id, {
      uploadId: record.id,
      orgId: req.user!.orgId,
      fileType,
      filePath: record.storagePath
    });
    res.json({ success: true, data: record });
  })
);

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const uploads = await prisma.orgUpload.findMany({
      where: { orgId: req.user!.orgId },
      orderBy: { createdAt: "desc" },
      take: 50
    });
    res.json({ success: true, data: { items: uploads } });
  })
);

router.get(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const uploadRec = await prisma.orgUpload.findFirst({
      where: { id: req.params.id, orgId: req.user!.orgId }
    });
    if (!uploadRec) throw notFound("Upload not found");
    res.json({ success: true, data: uploadRec });
  })
);

export default router;

