import { Tender } from "@prisma/client";

export interface AnalysisResult {
  summary: string;
  eligibilityNotes: string;
  documentsRequired: unknown;
  riskFlags: unknown;
  parsedItems: unknown;
  computedFields: unknown;
}

export const runAiAnalysis = async (tender: Tender): Promise<AnalysisResult> => {
  // TODO: Replace with real LLM integration
  return {
    summary: `Summary for tender ${tender.title}`,
    eligibilityNotes: "Eligibility based on basic rules. Verify manually.",
    documentsRequired: ["PAN", "GST", "Past performance"],
    riskFlags: ["Auto-generated; verify"],
    parsedItems: [],
    computedFields: { confidence: 0.6 }
  };
};

