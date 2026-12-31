import "server-only";

import { authed } from "../session";
import { api } from "./http";

/** GET /reviews/mine (lawyer): reviews of the signed-in advocate, newest first. No reviewer name is shared. */
export type MyReview = {
  id: string;
  overall: number;
  comment?: string;
  matter?: string; // the engagement's title, absent for some consultations
  response?: string;
  createdAt: string;
};

export const getMyReviews = () => authed((token) => api<MyReview[]>("/reviews/mine", { token }));
