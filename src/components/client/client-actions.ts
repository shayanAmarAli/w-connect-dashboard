"use server";

import { refresh } from "next/cache";
import { api, ApiError } from "@/lib/api/http";
import type { User } from "@/lib/api/types";
import { getCurrentUser, withAuth } from "@/lib/session";

// Client dashboard writes: consultation cancel/confirm, reviews, profile, photo, email verification and the password
// reset email. Inputs come from the browser, so each action re-checks them; the backend validates again, and its
// `detail` is safe to show. Success refreshes the page so it shows the committed state.

export type Failure = { error: string };

const fail = (e: unknown): Failure => ({ error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again." });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

async function run(call: (token: string) => Promise<unknown>): Promise<Failure | undefined> {
  try {
    await withAuth(call);
  } catch (e) {
    return fail(e);
  }
  refresh();
}

export async function cancelConsultation(rawId: string) {
  const id = str(rawId);
  if (!UUID.test(id)) return { error: "This consultation couldn't be found." };
  return run((token) => api(`/consultations/${id}/cancel`, { method: "POST", token }));
}

/** The client's "it happened": completes the consultation and releases the fee to the advocate. */
export async function confirmConsultation(rawId: string) {
  const id = str(rawId);
  if (!UUID.test(id)) return { error: "This consultation couldn't be found." };
  return run((token) => api(`/consultations/${id}/complete`, { method: "POST", token }));
}

const RATINGS = ["overall", "communication", "clarity", "professionalism", "valueForMoney"] as const;
export type ReviewInput = { engagementType: string; engagementId: string; comment: string } & Record<(typeof RATINGS)[number], number>;

export async function submitReview(input: ReviewInput) {
  const engagementType = input?.engagementType === "matter" ? "matter" : input?.engagementType === "consultation" ? "consultation" : null;
  const engagementId = str(input?.engagementId);
  const comment = str(input?.comment);
  if (!engagementType || !UUID.test(engagementId)) return { error: "This consultation can't be reviewed." };
  if (RATINGS.some((k) => !Number.isInteger(input[k]) || input[k] < 1 || input[k] > 5)) return { error: "Give every rating from 1 to 5 stars." };
  if (!comment) return { error: "Write a few words about your experience." };
  if (comment.length > 2000) return { error: "Keep your review under 2,000 characters." };
  const ratings = Object.fromEntries(RATINGS.map((k) => [k, input[k]]));
  return run((token) => api("/reviews", { method: "POST", token, body: { engagementType, engagementId, comment, ...ratings } }));
}

export async function updateProfile(input: { fullName: string; email: string; mobile: string }) {
  const fullName = str(input?.fullName);
  const email = str(input?.email).toLowerCase();
  const mobile = str(input?.mobile);
  if (fullName.length < 2 || fullName.length > 100) return { error: "Enter your full name." };
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!/^[+\d][\d\s-]{9,15}$/.test(mobile)) return { error: "Enter a valid Pakistani mobile number, e.g. 0300 1234567." };
  return run((token) => api<User>("/me/profile", { method: "PUT", token, body: { fullName, email, mobile } }));
}

const PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

export async function uploadPhoto(form: FormData) {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo first." };
  if (!PHOTO_TYPES.has(file.type)) return { error: "Choose a JPG, PNG, WebP or HEIC image." };
  if (file.size > 10 * 1024 * 1024) return { error: "The photo must be 10 MB or smaller." };
  const body = new FormData();
  body.set("file", file);
  return run((token) => api<User>("/me/photo", { method: "POST", token, body }));
}

export async function resendVerification(): Promise<{ sent: true } | Failure> {
  try {
    await withAuth((token) => api("/me/email/verification", { method: "POST", token }));
    return { sent: true };
  } catch (e) {
    return fail(e);
  }
}

/** Emails a password reset link to the signed-in user's own address (the backend has no change-password call). */
export async function sendPasswordReset(): Promise<{ sent: true } | Failure> {
  const email = (await getCurrentUser())?.email;
  if (!email) return { error: "Add an email address to your profile first." };
  try {
    await api("/auth/password/forgot", { method: "POST", body: { email } });
    return { sent: true };
  } catch (e) {
    return fail(e);
  }
}
