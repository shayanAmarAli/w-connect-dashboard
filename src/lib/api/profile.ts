import "server-only";

import { authed } from "../session";
import { api, apiOrNull } from "./http";

// The advocate's own records: the live public profile (GET /lawyers/me, 404 until the application is approved) and the
// reference lists its fields are picked from.

/** GET /lawyers/me: the public directory card. Vocabularies (city, specializations, level) are display names. */
export type MyLawyerProfile = {
  id: string;
  name: string;
  level: string;
  courtTier: string;
  city: string;
  area?: string | null;
  specializations: string[];
  primary: string;
  years: number;
  barCouncil: string;
  fee: number;
  rating: number;
  reviews: number;
  verified: boolean;
  languages: string[];
  bio?: string | null;
  education?: string | null;
  chamber?: string | null;
  officeAddress?: string | null;
  photoUrl?: string | null;
};

export type Lookups = {
  cities: { id: number; name: string }[];
  specializations: { id: number; name: string }[];
  barCouncils: { id: number; name: string }[];
  courts: { id: number; name: string; tribunal: boolean; sortOrder: number }[];
};

export const getMyLawyerProfile = () => authed((token) => apiOrNull<MyLawyerProfile>("/lawyers/me", { token }));

/** Public reference data (no login). */
export const getLookups = () => api<Lookups>("/reference/lookups");
