// Sample conversations between advocate "Ayesha Khan" and her clients, shared by Messages (36) and Client
// Communication (59) so a thread reads the same in both. Unread counts add up to the sidebar's Messages badge (3).
export type Message = { from: "client" | "advocate"; text: string; at: string; file?: { name: string; sizeKb: number } };

export type Conversation = { clientId: string; area: string; unread: number; lastAt: string; messages: Message[] };

export const CONVERSATIONS: Conversation[] = [
  {
    clientId: "sara-ahmed", area: "Family Law", unread: 1, lastAt: "11:24 AM",
    messages: [
      { from: "client", text: "Assalamualaikum Advocate, I wanted to ask about the next hearing date for my case.", at: "Dec 16, 2025 · 10:15 AM" },
      { from: "advocate", text: "Wa Alaikum Assalam. Your next hearing is on Jan 08, 2026 at 11:00 AM in the Family Court, Lahore. I will share the details shortly.", at: "Dec 16, 2025 · 10:20 AM" },
      { from: "advocate", text: "Here is the draft custody agreement for you to review.", at: "Dec 16, 2025 · 10:22 AM", file: { name: "Custody Agreement Draft.docx", sizeKb: 120 } },
      { from: "client", text: "Thank you for your guidance!", at: "Dec 16, 2025 · 11:24 AM" },
    ],
  },
  {
    clientId: "usman-ali", area: "Property Law", unread: 1, lastAt: "Yesterday",
    messages: [
      { from: "advocate", text: "I have reviewed the property documents you uploaded.", at: "Dec 15, 2025 · 04:10 PM" },
      { from: "client", text: "Can you share the document?", at: "Dec 15, 2025 · 05:02 PM" },
    ],
  },
  {
    clientId: "fatima-noor", area: "Consumer Rights", unread: 1, lastAt: "Dec 14",
    messages: [{ from: "client", text: "I have a question about the case.", at: "Dec 14, 2025 · 02:30 PM" }],
  },
  {
    clientId: "zain-ul-abedin", area: "Consumer Rights", unread: 0, lastAt: "Dec 13",
    messages: [
      { from: "advocate", text: "I have received your consultation request for Dec 24.", at: "Dec 13, 2025 · 09:40 AM" },
      { from: "client", text: "Appointment confirmed. 👍", at: "Dec 13, 2025 · 09:55 AM" },
    ],
  },
  {
    clientId: "bilal-ahmed", area: "Family Law", unread: 0, lastAt: "Dec 12",
    messages: [
      { from: "advocate", text: "The petition has been drafted and is ready for your signature.", at: "Dec 12, 2025 · 10:00 AM" },
      { from: "client", text: "Thank you, Advocate!", at: "Dec 12, 2025 · 10:30 AM" },
    ],
  },
];

export function findConversation(clientId: string) {
  return CONVERSATIONS.find((c) => c.clientId === clientId);
}
