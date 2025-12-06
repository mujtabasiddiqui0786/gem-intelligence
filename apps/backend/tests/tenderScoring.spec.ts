import { computeTenderScore } from "../src/services/tenderScoring";

describe("tender scoring", () => {
  const tender = {
    id: "t1",
    categoryCode: "123",
    location: "Delhi",
    estimatedValue: 100000,
    description: "Office supplies and printing",
    title: "Test",
    source: "",
    externalId: "",
    buyerOrgName: null,
    buyerOrgCode: null,
    department: null,
    categoryName: null,
    emdAmount: null,
    bidStartDate: null,
    bidEndDate: null,
    publishDate: null,
    status: null,
    rawData: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    buyerId: null
  } as any;

  const profile = {
    orgId: "o1",
    categories: ["123"],
    statesServed: ["Delhi"],
    avgOrderValue: 120000,
    capacityNotes: null,
    businessType: null,
    keywords: ["printing"],
    id: "o1"
  } as any;

  it("boosts score when category and location match", () => {
    const result = computeTenderScore({ tender, vendorProfile: profile });
    expect(result.suitabilityScore).toBeGreaterThan(70);
    expect(result.fitReason).toContain("Category");
  });

  it("penalizes when value out of range", () => {
    const lowTender = { ...tender, estimatedValue: 1000 };
    const result = computeTenderScore({ tender: lowTender, vendorProfile: profile });
    expect(result.suitabilityScore).toBeLessThan(60);
  });
});

