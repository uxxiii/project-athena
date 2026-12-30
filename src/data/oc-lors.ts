export interface OcLorRecord {
  credentialId: string;
  recipientName: string;
  email: string;
  role: string;
  department: string;
  eventTitle: string;
  eventDates: string;
  issueDate: string;
  issuedBy: string;
  pdfUrl: string;
  summary: string;
}

export const OC_LORS: OcLorRecord[] = [
  {
    credentialId: "ATH-LOR-2026-SWARA",
    recipientName: "Swara Sinha",
    email: "swarasinhaXI@gmail.com",
    role: "Advisor",
    department: "Advisory Board & Secretariat",
    eventTitle: "Athena Summit 2026",
    eventDates: "20–21 November 2026",
    issueDate: "17 December 2026",
    issuedBy: "Devpreeti Mukherji, Founder — Project Athena",
    pdfUrl: "/lors/LOR - Swara Sinha.pdf",
    summary:
      "Served as Advisor for Athena Summit 2026 — led external institutional communications with CNLU & host school, and supervised the Logistics, Outreach, and Delegate Affairs teams.",
  },
  {
    credentialId: "ATH-LOR-2026-ADVIKA",
    recipientName: "Advika Nath",
    email: "advikanath11@gmail.com",
    role: "Creative Director",
    department: "Design, Marketing & Core Secretariat",
    eventTitle: "Athena Summit 2026",
    eventDates: "20–21 November 2026",
    issueDate: "17 December 2026",
    issuedBy: "Devpreeti Mukherji, Founder — Project Athena",
    pdfUrl: "/lors/LOR - Advika Nath.pdf",
    summary:
      "Served as Creative Director of Athena Summit 2026 — shaped Project Athena's colour palette, marketing strategy, public relations, visual posts, and social media.",
  },
];

export function findOcLorsByEmail(email: string): OcLorRecord[] {
  const clean = email.trim().toLowerCase();
  if (!clean) return [];
  return OC_LORS.filter((r) => r.email.trim().toLowerCase() === clean);
}

export function findOcLorByCredentialId(credentialId: string): OcLorRecord | undefined {
  const clean = credentialId.trim().toUpperCase();
  if (!clean) return undefined;
  return OC_LORS.find((r) => r.credentialId.toUpperCase() === clean);
}
