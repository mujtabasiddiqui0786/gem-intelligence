import { Tender, VendorProfile } from "@prisma/client";

interface ScoreInput {
  tender: Tender;
  vendorProfile: VendorProfile | null;
}

export interface ScoreResult {
  suitabilityScore: number;
  profitabilityScore: number;
  fitReason: string;
}

export const computeTenderScore = ({ tender, vendorProfile }: ScoreInput): ScoreResult => {
  let score = 50;
  const reasons: string[] = [];

  if (vendorProfile?.categories && tender.categoryCode) {
    const categories: string[] = (vendorProfile.categories as any[]).map(String);
    if (categories.includes(tender.categoryCode)) {
      score += 20;
      reasons.push("Category matches vendor capability");
    }
  }

  if (vendorProfile?.statesServed && tender.location) {
    const states: string[] = (vendorProfile.statesServed as any[]).map(String);
    if (states.some((state) => tender.location?.toLowerCase().includes(state.toLowerCase()))) {
      score += 15;
      reasons.push("Location within served states");
    }
  }

  if (tender.estimatedValue && vendorProfile?.avgOrderValue) {
    const ratio = tender.estimatedValue / vendorProfile.avgOrderValue;
    if (ratio >= 0.5 && ratio <= 2) {
      score += 10;
      reasons.push("Estimated value aligned with past orders");
    } else if (ratio < 0.3 || ratio > 3) {
      score -= 10;
      reasons.push("Estimated value outside comfort range");
    }
  }

  if (vendorProfile?.keywords && tender.description) {
    const keywords: string[] = (vendorProfile.keywords as any[]).map((k) => String(k).toLowerCase());
    const found = keywords.filter((k) => tender.description?.toLowerCase().includes(k));
    if (found.length > 0) {
      score += Math.min(10, found.length * 2);
      reasons.push("Tender description mentions vendor keywords");
    }
  }

  const suitabilityScore = Math.max(0, Math.min(100, score));
  const profitabilityScore = tender.estimatedValue ? Math.min(100, tender.estimatedValue / 100000) : 50;
  return {
    suitabilityScore,
    profitabilityScore,
    fitReason: reasons.join("; ") || "Auto-evaluated by rules"
  };
};

