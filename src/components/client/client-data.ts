// Sample data for the client dashboard (screens 12–30) until there is an API. The signed-in client is Hassan Raza and
// the advocates are the website's own (same names and photos), because the mockups give the client the name of a
// website advocate (Ali Raza Khan); see design-variants D1. Every client screen reads from here.

export const CLIENT_USER = {
  name: "Hassan Raza",
  photo: "/images/people/hassan-raza.webp",
  role: "Client",
  email: "hassan.raza@email.com",
  phone: "+92 321 4567890",
  city: "Lahore",
  since: "Oct 2025",
};

export type Advocate = { id: string; name: string; photo: string; area: string; city: string; rating: number; reviews: number; years: number; fee: number; tags: string[]; bio: string };

export const ADVOCATES: Advocate[] = [
  { id: "ali-raza-khan", name: "Ali Raza Khan", photo: "/images/people/ali-raza-khan.webp", area: "Property & Civil Law", city: "Lahore", rating: 4.8, reviews: 220, years: 10, fee: 5000, tags: ["Property Law", "Civil Law", "Business Law"], bio: "Experienced advocate with over 10 years in property and civil law." },
  { id: "ayesha-fatima", name: "Ayesha Fatima", photo: "/images/people/ayesha-fatima.webp", area: "Family Law", city: "Karachi", rating: 4.8, reviews: 280, years: 8, fee: 4000, tags: ["Family Law", "Divorce", "Child Custody"], bio: "Compassionate lawyer for family and personal matters." },
  { id: "usman-tariq", name: "Usman Tariq", photo: "/images/people/usman-tariq.webp", area: "Criminal Law", city: "Islamabad", rating: 4.7, reviews: 250, years: 12, fee: 5500, tags: ["Criminal Law", "Bail", "Appeals"], bio: "Defence counsel with twelve years of trial and appellate work." },
  { id: "faisal-mahmood", name: "Faisal Mahmood", photo: "/images/people/faisal-mahmood.webp", area: "Tax & FBR Law", city: "Rawalpindi", rating: 4.7, reviews: 210, years: 15, fee: 4500, tags: ["Tax Law", "FBR", "Corporate Law"], bio: "Expert in tax and corporate law with practical solutions." },
];

export function findAdvocate(id: string) {
  return ADVOCATES.find((a) => a.id === id);
}

export const FAVORITE_ADVOCATE_IDS = ["ali-raza-khan", "ayesha-fatima", "faisal-mahmood"];

// Brief statuses (design-variants C6 style): In Review (amber), Resolved (green), Cancelled (red).
export type BriefStatus = "In Review" | "Resolved" | "Cancelled";

export type Brief = {
  id: string;
  title: string;
  summary: string;
  category: "property" | "family" | "agreement" | "tax";
  submitted: string;
  status: BriefStatus;
  statusNote: string;
  advocateId?: string;
  caseType: string;
  expectedResponse: string;
  details: string;
  notes?: string;
  documents: { name: string; kind: "PDF" | "DOCX" | "JPG"; sizeKb: number }[];
  progress: { label: string; at?: string; done: boolean }[];
};

export const BRIEFS: Brief[] = [
  {
    id: "property-dispute", title: "Property Dispute – House Ownership", summary: "Need advice on property ownership and legal rights.", category: "property",
    submitted: "Dec 08, 2025 · 10:24 AM", status: "In Review", statusNote: "Expected in 1–2 days", advocateId: "ali-raza-khan", caseType: "Property Law", expectedResponse: "1–2 Days",
    details: "I need legal advice regarding title ownership rights of my house. The property is in my name but there is a dispute with my relative over the ownership claim.",
    notes: "Please provide guidance on the legal options available in Pakistan.",
    documents: [{ name: "Your Request Details.pdf", kind: "PDF", sizeKb: 120 }, { name: "Additional Information.docx", kind: "DOCX", sizeKb: 85 }],
    progress: [
      { label: "Request Submitted", at: "Dec 08, 2025 · 10:24 AM", done: true },
      { label: "Under Review", at: "Dec 08, 2025 · 11:00 AM", done: true },
      { label: "Advocate Response", done: false },
      { label: "Final Report", done: false },
    ],
  },
  {
    id: "divorce-guidance", title: "Family Law – Divorce Guidance", summary: "Seeking advice on divorce procedure in Pakistan.", category: "family",
    submitted: "Dec 05, 2025 · 03:15 PM", status: "Resolved", statusNote: "Completed on Dec 06, 2025", advocateId: "ayesha-fatima", caseType: "Family Law", expectedResponse: "1–2 Days",
    details: "I would like to understand the divorce procedure, the documents required and the expected timeline.",
    documents: [{ name: "Marriage Certificate.pdf", kind: "PDF", sizeKb: 210 }],
    progress: [
      { label: "Request Submitted", at: "Dec 05, 2025 · 03:15 PM", done: true },
      { label: "Under Review", at: "Dec 05, 2025 · 04:00 PM", done: true },
      { label: "Advocate Response", at: "Dec 06, 2025 · 10:30 AM", done: true },
      { label: "Final Report", at: "Dec 06, 2025 · 05:00 PM", done: true },
    ],
  },
  {
    id: "agreement-drafting", title: "Agreement Drafting – Business", summary: "Draft a partnership agreement for our company.", category: "agreement",
    submitted: "Nov 28, 2025 · 11:12 AM", status: "Cancelled", statusNote: "By you", caseType: "Corporate Law", expectedResponse: "2–3 Days",
    details: "We need a partnership agreement for a two-partner trading business.",
    documents: [],
    progress: [{ label: "Request Submitted", at: "Nov 28, 2025 · 11:12 AM", done: true }, { label: "Cancelled", at: "Nov 28, 2025 · 06:40 PM", done: true }],
  },
  {
    id: "fbr-notice", title: "Tax Consultation – FBR Notice", summary: "Need help with FBR notice and tax appeal.", category: "tax",
    submitted: "Nov 25, 2025 · 09:30 AM", status: "Resolved", statusNote: "Completed on Nov 26, 2025", advocateId: "faisal-mahmood", caseType: "Tax Law", expectedResponse: "1–2 Days",
    details: "I received a notice from FBR about my 2024 return and need help with the reply and a possible appeal.",
    documents: [{ name: "FBR Notice.pdf", kind: "PDF", sizeKb: 150 }],
    progress: [
      { label: "Request Submitted", at: "Nov 25, 2025 · 09:30 AM", done: true },
      { label: "Under Review", at: "Nov 25, 2025 · 10:15 AM", done: true },
      { label: "Advocate Response", at: "Nov 26, 2025 · 09:00 AM", done: true },
      { label: "Final Report", at: "Nov 26, 2025 · 04:00 PM", done: true },
    ],
  },
];

export function findBrief(id: string) {
  return BRIEFS.find((b) => b.id === id);
}

export type ClientAppointment = {
  id: string;
  advocateId: string;
  date: string; // yyyy-mm-dd
  start: string;
  end: string;
  mode: "Video Call" | "In-Person";
  status: "Confirmed" | "Completed" | "Cancelled";
  topic: string;
  briefId?: string;
};

export const CLIENT_APPOINTMENTS: ClientAppointment[] = [
  { id: "c-apt-1222", advocateId: "ali-raza-khan", date: "2025-12-22", start: "11:00 AM", end: "11:30 AM", mode: "Video Call", status: "Confirmed", topic: "Property Dispute", briefId: "property-dispute" },
  { id: "c-apt-1126", advocateId: "faisal-mahmood", date: "2025-11-26", start: "10:00 AM", end: "10:30 AM", mode: "Video Call", status: "Completed", topic: "FBR Notice", briefId: "fbr-notice" },
  { id: "c-apt-1120", advocateId: "ayesha-fatima", date: "2025-11-20", start: "03:00 PM", end: "03:30 PM", mode: "Video Call", status: "Completed", topic: "Divorce Guidance", briefId: "divorce-guidance" },
  { id: "c-apt-1028", advocateId: "usman-tariq", date: "2025-10-28", start: "04:00 PM", end: "04:30 PM", mode: "In-Person", status: "Completed", topic: "Criminal Law Advice" },
];

export type PaymentMethod = "JazzCash" | "Easypaisa" | "Bank Transfer" | "Debit Card";

export type Payment = {
  id: string; // transaction id, e.g. TXN20251220112045
  at: string;
  title: string;
  detail: string;
  kind: "Consultation" | "Legal Service";
  amount: number;
  method: PaymentMethod;
  status: "Completed";
  advocateId?: string;
};

export const PAYMENTS: Payment[] = [
  { id: "TXN20251220112045", at: "Dec 20, 2025 · 11:20 AM", title: "Consultation Fee", detail: "Consultation with Ali Raza Khan", kind: "Consultation", amount: 5000, method: "JazzCash", status: "Completed", advocateId: "ali-raza-khan" },
  { id: "TXN20251208103012", at: "Dec 08, 2025 · 10:30 AM", title: "Legal Brief Review", detail: "Property Dispute brief", kind: "Legal Service", amount: 3000, method: "Easypaisa", status: "Completed" },
  { id: "TXN20251125090105", at: "Nov 25, 2025 · 09:01 AM", title: "Consultation Fee", detail: "Consultation with Faisal Mahmood", kind: "Consultation", amount: 4500, method: "Bank Transfer", status: "Completed", advocateId: "faisal-mahmood" },
  { id: "TXN20251119144532", at: "Nov 19, 2025 · 02:45 PM", title: "Consultation Fee", detail: "Consultation with Ayesha Fatima", kind: "Consultation", amount: 4000, method: "JazzCash", status: "Completed", advocateId: "ayesha-fatima" },
  { id: "TXN20251105161820", at: "Nov 05, 2025 · 04:18 PM", title: "Family Law Brief", detail: "Document preparation", kind: "Legal Service", amount: 4000, method: "Debit Card", status: "Completed" },
  { id: "TXN20251027120940", at: "Oct 27, 2025 · 12:09 PM", title: "Consultation Fee", detail: "Consultation with Usman Tariq", kind: "Consultation", amount: 5500, method: "Easypaisa", status: "Completed", advocateId: "usman-tariq" },
];

export function findPayment(id: string) {
  return PAYMENTS.find((p) => p.id === id);
}

export const formatPKR = (n: number) => `PKR ${n.toLocaleString("en-US")}`;

export type ClientDocument = { id: string; name: string; kind: "PDF" | "DOCX" | "JPG"; type: "Legal Brief" | "Supporting Doc" | "Other"; uploaded: string; sizeKb: number; briefId?: string; sharedWith: string };

export const CLIENT_DOCUMENTS: ClientDocument[] = [
  { id: "case-details", name: "Case Details.pdf", kind: "PDF", type: "Legal Brief", uploaded: "Dec 10, 2025 · 11:45 AM", sizeKb: 245, briefId: "property-dispute", sharedWith: "Advocate Only" },
  { id: "property-agreement", name: "Property Agreement.docx", kind: "DOCX", type: "Supporting Doc", uploaded: "Dec 08, 2025 · 04:20 PM", sizeKb: 320, briefId: "property-dispute", sharedWith: "Advocate Only" },
  { id: "identity-proof", name: "Identity Proof.jpg", kind: "JPG", type: "Other", uploaded: "Dec 05, 2025 · 01:15 PM", sizeKb: 1229, sharedWith: "WakeelConnect verification" },
  { id: "fbr-notice", name: "FBR Notice.pdf", kind: "PDF", type: "Legal Brief", uploaded: "Nov 25, 2025 · 09:30 AM", sizeKb: 150, briefId: "fbr-notice", sharedWith: "Advocate Only" },
  { id: "marriage-certificate", name: "Marriage Certificate.pdf", kind: "PDF", type: "Supporting Doc", uploaded: "Nov 20, 2025 · 03:25 PM", sizeKb: 210, briefId: "divorce-guidance", sharedWith: "Advocate Only" },
];

export function findClientDocument(id: string) {
  return CLIENT_DOCUMENTS.find((d) => d.id === id);
}

export const STORAGE_LIMIT_KB = 10 * 1024;

export type TicketMessage = { from: "client" | "support"; text: string; at: string };

export const TICKETS = [
  {
    id: "ST20251215012", subject: "Document Upload Issue", category: "Document Issue", priority: "Normal", status: "In Progress" as const, created: "Dec 15, 2025 · 11:45 AM",
    messages: [
      { from: "client", text: "I am facing an issue while uploading my legal document. The file is not showing after upload.", at: "Dec 15, 2025 · 11:45 AM" },
      { from: "support", text: "Thank you for reaching out. Please try again with a smaller file or use PDF format. If the issue persists, we'll escalate it to our technical team.", at: "Dec 15, 2025 · 12:10 PM" },
      { from: "client", text: "Sure, I'll try with a smaller file. Thank you!", at: "Dec 15, 2025 · 12:20 PM" },
      { from: "support", text: "You're welcome! Feel free to reach out if you need further help.", at: "Dec 15, 2025 · 12:25 PM" },
    ] satisfies TicketMessage[],
  },
];

export function findTicket(id: string) {
  return TICKETS.find((t) => t.id === id);
}

export const CLIENT_REVIEWS = [
  { advocateId: "faisal-mahmood", date: "Nov 26, 2025", duration: "Consultation (30 min)", rating: 5, text: "Excellent consultation! He explained the FBR notice clearly and gave practical advice for the reply. Highly recommended." },
  { advocateId: "ayesha-fatima", date: "Nov 20, 2025", duration: "Consultation (30 min)", rating: 4, text: "Good experience. She was professional and helpful, and provided clear guidance on the procedure." },
  { advocateId: "usman-tariq", date: "Oct 28, 2025", duration: "Consultation (30 min)", rating: 5, text: "Very knowledgeable and responsive. He answered all my questions in detail and suggested the best next steps." },
];

export type ClientMessage = { from: "client" | "advocate"; text: string; at: string; file?: { name: string; sizeKb: number } };

// Unread counts add up to the client sidebar's Messages badge (2).
export const CLIENT_CONVERSATIONS: { advocateId: string; unread: number; lastAt: string; messages: ClientMessage[] }[] = [
  {
    advocateId: "ali-raza-khan", unread: 1, lastAt: "10:24 AM",
    messages: [
      { from: "advocate", text: "Your case is under review. We'll get back to you with an update shortly.", at: "Dec 16, 2025 · 09:40 AM" },
      { from: "client", text: "Thank you. Can you please confirm if the documents I uploaded are correct?", at: "Dec 16, 2025 · 09:58 AM" },
      { from: "advocate", text: "Yes, the documents are fine. We will proceed further.", at: "Dec 16, 2025 · 10:12 AM" },
      { from: "advocate", text: "Your document has been reviewed. Please find the notes attached.", at: "Dec 16, 2025 · 10:24 AM", file: { name: "Property_Documents.pdf", sizeKb: 245 } },
    ],
  },
  { advocateId: "ayesha-fatima", unread: 1, lastAt: "Yesterday", messages: [{ from: "advocate", text: "Sure, I will share it shortly.", at: "Dec 15, 2025 · 06:15 PM" }] },
  { advocateId: "faisal-mahmood", unread: 0, lastAt: "Nov 26", messages: [{ from: "advocate", text: "Your FBR reply has been filed. The case is in progress.", at: "Nov 26, 2025 · 04:00 PM" }] },
  { advocateId: "usman-tariq", unread: 0, lastAt: "Oct 28", messages: [{ from: "advocate", text: "Thank you for your help!", at: "Oct 28, 2025 · 05:10 PM" }] },
];
