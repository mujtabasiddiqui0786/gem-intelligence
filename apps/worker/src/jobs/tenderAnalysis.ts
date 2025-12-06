import { Job } from "bullmq";
import { TenderAnalysisJobPayload } from "@gem/shared";
import { prisma } from "../config/prisma.js";

const buildSummary = (description: string | null) => {
  if (!description) return "Summary not available.";
  const cleaned = description.replace(/\s+/g, " ").trim();
  return cleaned.slice(0, 240) + (cleaned.length > 240 ? "..." : "");
};

const buildEligibility = (description: string | null) => {
  if (!description) return ["General eligibility; verify in RFP."];
  const lower = description.toLowerCase();
  if (lower.includes("eligibility") || lower.includes("criteria")) {
    return ["Eligibility criteria detected in description. Review details."];
  }
  return ["Standard bidder eligibility applies; verify documents."];
};

export const handleTenderAnalysis = async (job: Job<TenderAnalysisJobPayload>) => {
  const tender = await prisma.tender.findUnique({ where: { id: job.data.tenderId } });
  if (!tender) return;

  const analysis = {
    summary: buildSummary(tender.description),
    eligibilityNotes: buildEligibility(tender.description).join(" "),
    documentsRequired: ["PAN", "GST", "Past performance"],
    riskFlags: ["Auto-generated stub; validate manually"],
    parsedItems: [],
    computedFields: { confidence: 0.55 },
    lastProcessedAt: new Date()
  };

  await prisma.tenderAIAnalysis.upsert({
    where: { tenderId: tender.id },
    update: analysis,
    create: { tenderId: tender.id, ...analysis }
  });
};

