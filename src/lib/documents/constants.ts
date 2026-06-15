export const DOCUMENT_KINDS = [
  "pan_card",
  "aadhaar",
  "bank_statements",
  "income_proof",
  "address_proof",
  "photo",
  "other",
] as const;

export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

export const DOCUMENT_KIND_LABELS: Record<DocumentKind, string> = {
  pan_card: "PAN card",
  aadhaar: "Aadhaar card",
  bank_statements: "Bank statements",
  income_proof: "Income proof (salary slip / ITR)",
  address_proof: "Address proof",
  photo: "Photograph",
  other: "Other document",
};

export const DOCUMENT_MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const DOCUMENT_ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
