"use server";

import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api/http";
import type { AuthResult } from "@/lib/api/types";
import { safeNext } from "@/lib/safe-next";
import { clearSession, homeFor, saveSession } from "@/lib/session";

// Dashboard login and logout. Signup and password reset live on the website. Inputs come from the browser, so they are
// re-checked here before the backend (which validates again); `detail` from a backend error is safe to show.

export type LoginState = { error: string; email: string } | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function logIn(_prev: LoginState, form: FormData): Promise<LoginState> {
  const raw = form.get("email");
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  const password = form.get("password");
  if (email.length > 254 || !EMAIL.test(email)) return { error: "Enter a valid email address.", email };
  if (typeof password !== "string" || !password) return { error: "Enter your password.", email };

  let result: AuthResult;
  try {
    result = await api<AuthResult>("/auth/login", { method: "POST", body: { email, password } });
  } catch (e) {
    return { error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again.", email };
  }
  await saveSession(result, form.get("remember") === "on");
  // ?next= only when it's a dashboard path the user's role can open; otherwise their own dashboard.
  const next = safeNext(form.get("next"));
  const home = homeFor(result.user);
  redirect(next.startsWith(home) ? next : home);
}

export async function logOut() {
  await clearSession();
  redirect("/login");
}
