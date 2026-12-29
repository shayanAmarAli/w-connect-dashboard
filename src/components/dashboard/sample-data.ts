// Sample clients, cases and documents for advocate "Ayesha Khan" until there is an API. Every screen reads from here (and
// appointments-data.ts), so a person, case or file shows the same details everywhere. Where the mockups contradict each
// other, these values follow the most common version.

export type Client = {
  id: string;
  name: string;
  photo?: string;
  clientId: string;
  phone: string;
  email: string;
  city: string;
  since: string;
  rating?: number;
  reviews?: number;
};

export const CLIENTS: Client[] = [
  { id: "sara-ahmed", name: "Sara Ahmed", photo: "/images/people/sara-ahmed.webp", clientId: "CLT-2025-451", phone: "+92 300 1234567", email: "sara.ahmed@email.com", city: "Lahore", since: "Dec 2025", rating: 4.8, reviews: 12 },
  { id: "usman-ali", name: "Usman Ali", photo: "/images/people/usman-ali.webp", clientId: "CLT-2025-447", phone: "+92 300 9876543", email: "usman.ali@email.com", city: "Lahore", since: "Nov 2025", rating: 4.6, reviews: 5 },
  { id: "zain-ul-abedin", name: "Zain Ul Abedin", photo: "/images/people/zain-ul-abedin.webp", clientId: "CLT-2025-462", phone: "+92 321 5550142", email: "zain.abedin@email.com", city: "Islamabad", since: "Dec 2025" },
  { id: "fatima-noor", name: "Fatima Noor", photo: "/images/people/fatima-noor.webp", clientId: "CLT-2025-433", phone: "+92 333 4440198", email: "fatima.noor@email.com", city: "Karachi", since: "Oct 2025", rating: 4.9, reviews: 3 },
  { id: "hina-khan", name: "Hina Khan", photo: "/images/people/hina-khan.webp", clientId: "CLT-2025-418", phone: "+92 345 7770125", email: "hina.khan@email.com", city: "Lahore", since: "Sep 2025", rating: 4.7, reviews: 2 },
  { id: "bilal-ahmed", name: "Bilal Ahmed", clientId: "CLT-2025-455", phone: "+92 302 6660173", email: "bilal.ahmed@email.com", city: "Rawalpindi", since: "Dec 2025" },
];

export function findClient(id: string) {
  return CLIENTS.find((c) => c.id === id);
}

// Case statuses (design-variants C6): In Progress (blue), Pending (amber), On Hold (orange), Resolved (green).
export type CaseStatus = "In Progress" | "Pending" | "On Hold" | "Resolved";

export type Case = {
  id: string; // route id, e.g. "wc-2025-1024"
  ref: string; // shown as "#WC-2025-1024"
  title: string;
  clientId: string;
  type: string;
  status: CaseStatus;
  court: string;
  nextHearing?: string;
  filed: string;
  lastUpdate: string;
  summary: string;
  timeline: { at: string; text: string; status: "Completed" | "In Progress" }[];
};

export const CASES: Case[] = [
  {
    id: "wc-2025-1024", ref: "#WC-2025-1024", title: "Property Dispute Case", clientId: "usman-ali", type: "Property Dispute", status: "In Progress",
    court: "Lahore High Court", nextHearing: "Dec 30, 2025", filed: "Dec 10, 2025", lastUpdate: "Dec 15, 2025 · 11:20 AM",
    summary: "The client has filed a complaint regarding land ownership with the local court. The opposing party is claiming shared ownership. We are preparing the legal brief and collecting additional documents.",
    timeline: [
      { at: "Dec 15, 2025 – 11:20 AM", text: "Case updated by Advocate", status: "Completed" },
      { at: "Dec 12, 2025 – 03:45 PM", text: "Documents uploaded by Client", status: "Completed" },
      { at: "Dec 10, 2025 – 10:30 AM", text: "Case assigned to Advocate", status: "In Progress" },
    ],
  },
  {
    id: "wc-2025-1023", ref: "#WC-2025-1023", title: "Family Law Matter", clientId: "sara-ahmed", type: "Family Law", status: "Pending",
    court: "Family Court, Lahore", nextHearing: "Jan 08, 2026", filed: "Dec 08, 2025", lastUpdate: "Dec 14, 2025 · 04:30 PM",
    summary: "Guidance on a family settlement and custody arrangement. Awaiting the client's documents before filing.",
    timeline: [
      { at: "Dec 14, 2025 – 04:30 PM", text: "Consultation completed", status: "Completed" },
      { at: "Dec 08, 2025 – 09:15 AM", text: "Case assigned to Advocate", status: "Completed" },
    ],
  },
  {
    id: "wc-2025-1022", ref: "#WC-2025-1022", title: "Consumer Rights", clientId: "fatima-noor", type: "Consumer Rights", status: "Resolved",
    court: "Consumer Court, Karachi", filed: "Nov 02, 2025", lastUpdate: "Dec 12, 2025 · 01:15 PM",
    summary: "Refund claim against a retailer for a defective product. Settled in the client's favour.",
    timeline: [
      { at: "Dec 12, 2025 – 01:15 PM", text: "Case resolved", status: "Completed" },
      { at: "Nov 02, 2025 – 11:00 AM", text: "Case assigned to Advocate", status: "Completed" },
    ],
  },
  {
    id: "wc-2025-1021", ref: "#WC-2025-1021", title: "Divorce Petition", clientId: "bilal-ahmed", type: "Family Law", status: "In Progress",
    court: "Family Court, Rawalpindi", nextHearing: "Jan 15, 2026", filed: "Dec 01, 2025", lastUpdate: "Dec 10, 2025 · 10:45 AM",
    summary: "Petition for dissolution of marriage, with maintenance to be agreed.",
    timeline: [
      { at: "Dec 10, 2025 – 10:45 AM", text: "Petition drafted", status: "Completed" },
      { at: "Dec 01, 2025 – 02:00 PM", text: "Case assigned to Advocate", status: "Completed" },
    ],
  },
  {
    id: "wc-2025-1019", ref: "#WC-2025-1019", title: "Land Ownership Case", clientId: "hina-khan", type: "Property Law", status: "On Hold",
    court: "Civil Court, Lahore", filed: "Oct 20, 2025", lastUpdate: "Dec 08, 2025 · 02:20 PM",
    summary: "Title verification for inherited land. On hold until the revenue record is issued.",
    timeline: [
      { at: "Dec 08, 2025 – 02:20 PM", text: "Put on hold: waiting for revenue record", status: "Completed" },
      { at: "Oct 20, 2025 – 12:00 PM", text: "Case assigned to Advocate", status: "Completed" },
    ],
  },
];

export function findCase(id: string) {
  return CASES.find((c) => c.id === id);
}

export function casesForClient(clientId: string) {
  return CASES.filter((c) => c.clientId === clientId);
}

export type DocumentKind = "PDF" | "DOCX" | "ZIP" | "XLSX" | "JPG";

export type CaseDocument = {
  id: string;
  name: string;
  kind: DocumentKind;
  caseId: string;
  sizeKb: number;
  uploaded: string;
  uploadedBy: string;
  category: string;
  sharedWithClient: boolean;
};

export const DOCUMENTS: CaseDocument[] = [
  { id: "case-brief", name: "Case Brief.pdf", kind: "PDF", caseId: "wc-2025-1024", sizeKb: 245, uploaded: "Dec 15, 2025 · 11:20 AM", uploadedBy: "Ayesha Khan", category: "Case Documents", sharedWithClient: true },
  { id: "legal-notice", name: "Legal Notice.docx", kind: "DOCX", caseId: "wc-2025-1024", sizeKb: 180, uploaded: "Dec 14, 2025 · 03:45 PM", uploadedBy: "Ayesha Khan", category: "Case Documents", sharedWithClient: false },
  { id: "property-photos", name: "Property Photos.zip", kind: "ZIP", caseId: "wc-2025-1024", sizeKb: 2560, uploaded: "Dec 13, 2025 · 01:15 PM", uploadedBy: "Usman Ali", category: "Evidence", sharedWithClient: true },
  { id: "hearing-order", name: "Hearing Order.pdf", kind: "PDF", caseId: "wc-2025-1021", sizeKb: 98, uploaded: "Dec 12, 2025 · 10:45 AM", uploadedBy: "Ayesha Khan", category: "Court Orders", sharedWithClient: true },
  { id: "client-statement", name: "Client Statement.xlsx", kind: "XLSX", caseId: "wc-2025-1019", sizeKb: 64, uploaded: "Dec 10, 2025 · 03:20 PM", uploadedBy: "Hina Khan", category: "Statements", sharedWithClient: true },
  { id: "custody-agreement", name: "Custody Agreement Draft.docx", kind: "DOCX", caseId: "wc-2025-1023", sizeKb: 120, uploaded: "Dec 14, 2025 · 05:10 PM", uploadedBy: "Ayesha Khan", category: "Drafts", sharedWithClient: false },
];

export function findDocument(id: string) {
  return DOCUMENTS.find((d) => d.id === id);
}

export function formatSize(kb: number) {
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
}
