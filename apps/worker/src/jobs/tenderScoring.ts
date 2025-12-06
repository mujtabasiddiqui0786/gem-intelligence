import { Job } from "bullmq";
import { OrgTenderScoringJobPayload, TenderDecision } from "@gem/shared";
import { prisma } from "../config/prisma.js";
import { computeTenderScore } from "@backend/services/tenderScoring";

export const handleTenderScoring = async (job: Job<OrgTenderScoringJobPayload>) => {
  const tender = await prisma.tender.findUnique({ where: { id: job.data.tenderId } });
  if (!tender) return;
  const profile = await prisma.vendorProfile.findUnique({ where: { orgId: job.data.orgId } });
  const result = computeTenderScore({ tender, vendorProfile: profile });
  await prisma.orgTenderScore.upsert({
    where: { orgId_tenderId: { orgId: job.data.orgId, tenderId: job.data.tenderId } },
    update: { ...result },
    create: {
      orgId: job.data.orgId,
      tenderId: job.data.tenderId,
      decision: TenderDecision.UNDECIDED,
      isStarred: false,
      notes: null,
      ...result
    }
  });
};

