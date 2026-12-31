"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { api, apiOrNull, ApiError } from "@/lib/api/http";
import type { Application } from "@/lib/api/verification";
import { withAuth } from "@/lib/session";
import { kycContentType, kycFileProblem } from "./kyc-data";

// Verification writes: the application details (PUT /applications/me, which creates the draft), one document at a time
// (POST /applications/me/documents/{key}) and the submission with the applicant's consent (POST /applications/me/submit).
// The backend re-validates everything and refuses edits once the application is under review (409).

export type KycResult = { error: string } | { saved: true } | null;

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");
const fail = (e: unknown) => ({ error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again." });

export async function saveApplicationDetails(_prev: KycResult, form: FormData): Promise<KycResult> {
  const fullName = str(form.get("fullName"));
  const cnic = str(form.get("cnic"));
  const city = str(form.get("city"));
  const barCouncil = str(form.get("barCouncil"));
  const seniority = str(form.get("seniority"));
  const courtTier = str(form.get("courtTier"));
  const primarySpecialization = str(form.get("primarySpecialization"));
  const enrolmentYear = Number(str(form.get("enrolmentYear")));
  const fee = Number(str(form.get("fee")));
  if (!fullName) return { error: "Enter your full name." };
  if (!/^\d{5}-?\d{7}-?\d$/.test(cnic)) return { error: "CNIC must be 13 digits, e.g. 35202-1234567-8." };
  if (!city || !barCouncil || !seniority || !courtTier || !primarySpecialization) return { error: "Fill in every field marked as required." };
  if (!Number.isInteger(enrolmentYear) || enrolmentYear < 1950 || enrolmentYear > new Date().getFullYear()) return { error: "Enter the year you enrolled with the bar council." };
  if (!Number.isInteger(fee) || fee < 0) return { error: "Enter your consultation fee in whole rupees." };

  try {
    await withAuth(async (token) => {
      // The form edits only the required fields; optional ones already on the draft are kept.
      const current = await apiOrNull<Application>("/applications/me", { token });
      await api<Application>("/applications/me", {
        method: "PUT",
        token,
        body: {
          fullName, city, cnic, barCouncil, enrolmentYear, seniority, courtTier, fee, primarySpecialization,
          email: current?.email ?? null,
          officeAddress: current?.officeAddress ?? null,
          area: current?.area ?? null,
          chamber: current?.chamber ?? null,
          bio: current?.bio ?? null,
          secondarySpecializations: (current?.secondarySpecializations ?? []).filter((s) => s !== primarySpecialization),
        },
      });
    });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { saved: true };
}

export async function uploadKycDocument(form: FormData): Promise<{ error: string } | undefined> {
  const key = str(form.get("key"));
  const file = form.get("file");
  if (!/^[a-z][a-z-]{0,39}$/.test(key)) return { error: "Unknown document." };
  if (!(file instanceof File)) return { error: "Choose a file first." };
  const problem = kycFileProblem(file);
  const type = kycContentType(file.name);
  if (problem || !type) return { error: problem ?? "Use a JPG, PNG, WebP or HEIC photo." };
  const body = new FormData();
  body.append("file", new File([file], file.name, { type }));
  try {
    await withAuth((token) => api<Application>(`/applications/me/documents/${key}`, { method: "POST", body, token }));
  } catch (e) {
    return fail(e);
  }
  refresh();
}

export async function submitApplication(_prev: KycResult, form: FormData): Promise<KycResult> {
  const policyVersion = str(form.get("policyVersion"));
  const ticked = (name: string) => form.get(name) === "on";
  if (!ticked("acceptedTerms") || !ticked("acceptedPrivacy") || !ticked("acceptedDeclarations")) return { error: "Tick all three boxes to submit." };
  if (!policyVersion) return { error: "Reload the page and try again." };
  // The backend stores the consent with the clicker's address and browser as evidence (ClientOrigin), so pass on the
  // user's own, not this server's.
  const incoming = await headers();
  const origin = Object.fromEntries(
    [["X-Forwarded-For", incoming.get("x-forwarded-for")], ["User-Agent", incoming.get("user-agent")]].filter((h): h is [string, string] => !!h[1]),
  );
  try {
    await withAuth((token) =>
      api<Application>("/applications/me/submit", {
        method: "POST",
        token,
        headers: origin,
        body: { acceptedTerms: true, acceptedPrivacy: true, acceptedDeclarations: true, policyVersion },
      }),
    );
  } catch (e) {
    return fail(e);
  }
  redirect("/advocate/verification/status");
}
