export const generateChecklist = (tenderId: string) => {
  return {
    tenderId,
    checklist: ["Technical bid", "Financial bid", "Compliance sheet"]
  };
};

export const generateDocuments = (tenderId: string) => {
  // TODO: Hook into a real document templating system
  return {
    documentId: `doc-${tenderId}`,
    url: `https://example.com/documents/${tenderId}`,
    status: "READY"
  };
};

