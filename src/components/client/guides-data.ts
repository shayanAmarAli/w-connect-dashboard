// Legal guides (screen 19). Each opens its article on the website (design-variants B11), so the slug is the website's
// /blogs/<slug> path. The mockup's "All Topics (12)" shows 6 cards and no pagination; the count follows the list.

export type GuideTopic = "Property Law" | "Family Law" | "Civil Law" | "Tax Law" | "Business Law" | "Legal Process";

export type Guide = { slug: string; title: string; topic: GuideTopic; text: string; minutes: number; thumb: string };

export const GUIDES: Guide[] = [
  { slug: "property-dispute-in-pakistan", title: "Property Dispute in Pakistan", topic: "Property Law", text: "Learn how to resolve property disputes and protect your rights.", minutes: 5, thumb: "/images/articles/property.webp" },
  { slug: "family-law-in-pakistan", title: "Family Law in Pakistan", topic: "Family Law", text: "Understand your rights in marriage, divorce and child custody.", minutes: 5, thumb: "/images/articles/family.webp" },
  { slug: "consumer-rights", title: "Consumer Rights", topic: "Civil Law", text: "Know your rights as a consumer in Pakistan.", minutes: 6, thumb: "/images/articles/civil.webp" },
  { slug: "fbr-tax-guide", title: "FBR Tax Guide", topic: "Tax Law", text: "Get simple guidance on taxes and filing returns.", minutes: 6, thumb: "/images/articles/tax.webp" },
  { slug: "business-legal-essentials", title: "Business Legal Essentials", topic: "Business Law", text: "Important legal tips for running your business in Pakistan.", minutes: 6, thumb: "/images/articles/business.webp" },
  { slug: "court-process-guide", title: "Court Process Guide", topic: "Legal Process", text: "Step-by-step guide to court procedures in Pakistan.", minutes: 7, thumb: "/images/articles/contract.webp" },
];

export const POPULAR_GUIDE_SLUGS = ["property-dispute-in-pakistan", "family-law-in-pakistan", "consumer-rights", "fbr-tax-guide", "court-process-guide"];
