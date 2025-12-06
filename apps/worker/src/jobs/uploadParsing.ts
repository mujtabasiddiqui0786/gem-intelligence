import { Job } from "bullmq";
import fs from "fs";
import { OrgUploadParsingJobPayload, UploadStatus, OrderStatus } from "@gem/shared";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import axios from "axios";

const parseCsv = (filePath: string) => {
  const content = fs.readFileSync(filePath, "utf-8");
  const [headerLine, ...rows] = content.split(/\r?\n/).filter(Boolean);
  const headers = headerLine.split(",").map((h) => h.trim());
  return rows.map((row) => {
    const cols = row.split(",").map((c) => c.trim());
    return Object.fromEntries(headers.map((h, i) => [h, cols[i]]));
  });
};

export const handleUploadParsing = async (job: Job<OrgUploadParsingJobPayload>) => {
  const upload = await prisma.orgUpload.findUnique({ where: { id: job.data.uploadId } });
  if (!upload) return;
  await prisma.orgUpload.update({ where: { id: upload.id }, data: { status: UploadStatus.PROCESSING } });

  if (upload.fileType === "GEM_CSV" || upload.fileType === "ORDERS_CSV" || upload.fileType === "PAYMENTS_CSV") {
    try {
      const records = parseCsv(upload.storagePath);
      const orders = records.map((record) => ({
        orderRef: record.order_ref || record.orderRef || `ORD-${Date.now()}`,
        orderDate: record.order_date || record.orderDate || new Date().toISOString(),
        orderAmount: Number(record.amount || record.orderAmount || 0),
        itemDescription: record.itemDescription || record.description || "Parsed item",
        status: (record.status as OrderStatus) || OrderStatus.ONGOING
      }));

      const backendUrl = (env.BACKEND_URL || "http://localhost:4000/api/v1").replace(/\/$/, "");
      await axios.post(
        `${backendUrl}/admin/internal/uploads/${upload.id}/parsed`,
        { orders },
        { headers: { "x-service-token": env.SERVICE_TOKEN } }
      );

      await prisma.orgUpload.update({ where: { id: upload.id }, data: { status: UploadStatus.PROCESSED, errorMessage: null } });
    } catch (err: any) {
      await prisma.orgUpload.update({ where: { id: upload.id }, data: { status: UploadStatus.ERROR, errorMessage: err.message } });
    }
  } else {
    await prisma.orgUpload.update({
      where: { id: upload.id },
      data: { status: UploadStatus.PROCESSED, errorMessage: "PDF parsing stubbed" }
    });
  }
};

