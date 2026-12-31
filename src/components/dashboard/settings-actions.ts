"use server";

import { api, ApiError } from "@/lib/api/http";
import type { User } from "@/lib/api/types";
import { withAuth } from "@/lib/session";

type Result = { error: string } | { ok: string };
const fail = (e: unknown): Result => ({ error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again." });

/** Emails a fresh verification link (409 = already verified, 400 = no email on the account). */
export async function resendVerificationEmail(): Promise<Result> {
  try {
    await withAuth((token) => api<void>("/me/email/verification", { method: "POST", token }));
    return { ok: "Verification email sent. Check your inbox." };
  } catch (e) {
    return fail(e);
  }
}

/** Emails a password reset link to the signed-in account's own address (never an address from the browser). */
export async function sendPasswordResetLink(): Promise<Result> {
  try {
    const me = await withAuth((token) => api<User>("/me", { token }));
    if (!me.email) return { error: "Add an email address to your account first." };
    const email = me.email;
    const { expiresInSeconds } = await api<{ expiresInSeconds: number }>("/auth/password/forgot", { method: "POST", body: { email } });
    return { ok: `Reset link sent to ${email}. It expires in ${Math.round(expiresInSeconds / 60)} minutes.` };
  } catch (e) {
    return fail(e);
  }
}
