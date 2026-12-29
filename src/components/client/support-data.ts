import { BalanceIcon, BarChartIcon, CalendarMonthIcon, DescriptionIcon, PaymentsIcon, ShieldIcon, UploadIcon, VideocamIcon } from "../icons";

// Help & Support (21) and Submit a Support Ticket (28) sample data. Tickets themselves live in client-data.ts (TICKETS).

export const SUPPORT_EMAIL = "support@wakeelconnect.pk";
export const SUPPORT_PHONE = { href: "tel:+924211122233", label: "+92 42 111 222 33" };

// Screen 21 lists them all (there is no separate FAQ page); screen 28 picks its five by id. Answers point at dashboard pages.
export const FAQS = [
  { id: "book", icon: BalanceIcon, q: "How do I book a consultation?", a: "Find a lawyer on the WakeelConnect website, open their profile and choose Book Consultation. Pick a date and time and pay the fee; the appointment then appears under My Appointments." },
  { id: "brief", icon: DescriptionIcon, q: "What is a Legal Brief?", a: "A short written description of your legal issue, with any supporting documents. Advocates review it and reply with guidance. You can follow each brief under My Legal Briefs." },
  { id: "track", icon: BarChartIcon, q: "How can I track my case progress?", a: "Open My Legal Briefs and select a brief to see its status and progress steps. You also get a notification when an advocate responds." },
  { id: "reschedule", icon: CalendarMonthIcon, q: "Can I reschedule my appointment?", a: "Yes. Message your advocate from Messages to agree a new time, or open a support ticket and we will help you arrange it." },
  { id: "secure", icon: ShieldIcon, q: "Is my information secure?", a: "Your documents are shared only with the advocate you choose. You can add two-factor authentication to your account under Profile Settings › Account Security." },
  { id: "missing-consultation", icon: VideocamIcon, q: "Why is my consultation not showing?", a: "A consultation appears under My Appointments once its payment is confirmed. If it is still missing, check Payment History and open a support ticket with your transaction ID." },
  { id: "upload", icon: UploadIcon, q: "How to upload a document?", a: "Go to My Documents and choose Upload. Supported formats are PDF, DOC, DOCX, JPG and PNG, up to 10 MB per file." },
  { id: "payment-methods", icon: PaymentsIcon, q: "What payment methods are available?", a: "JazzCash, Easypaisa, bank transfer and debit card." },
];

export const TICKET_FORM_FAQ_IDS = ["track", "missing-consultation", "upload", "reschedule", "payment-methods"];

// Screen 28's category list isn't shown in the mockup (only "Document Issue" appears, on 29).
export const TICKET_CATEGORIES = ["Document Issue", "Appointment Issue", "Payment Issue", "Account & Login", "Technical Problem", "Other"];
