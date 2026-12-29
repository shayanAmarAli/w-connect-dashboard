// Sample client reviews for advocate "Ayesha Khan" (screen 39). Clients come from sample-data.ts.
export type Review = { clientId: string; rating: 1 | 2 | 3 | 4 | 5; date: string; text: string };

export const REVIEWS: Review[] = [
  { clientId: "sara-ahmed", rating: 5, date: "Dec 18, 2025", text: "Excellent service! The lawyer was very helpful and professional. Highly recommended." },
  { clientId: "usman-ali", rating: 4, date: "Dec 14, 2025", text: "Very smooth experience. Got clear guidance on my property case." },
  { clientId: "fatima-noor", rating: 5, date: "Dec 10, 2025", text: "Every question I had about my consumer complaint was answered quickly and clearly. I felt well prepared." },
  { clientId: "hina-khan", rating: 5, date: "Dec 17, 2025", text: "Helpful guidance and clear advice on my land case. Keep it up!" },
];

// Reviews per star (5 down to 1), 24 in all. The mockup's percentages (62/21/8/4/5) average 4.3, not its 4.8; these counts
// give the 4.8 rating and 96% satisfied clients shown everywhere else.
export const RATING_COUNTS = [20, 3, 1, 0, 0];
