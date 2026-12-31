"use server";

import { refresh } from "next/cache";
import { api, apiOrNull, ApiError } from "@/lib/api/http";
import type { MyLawyerProfile } from "@/lib/api/profile";
import { withAuth } from "@/lib/session";

// My Profile writes. Account details (name, email, mobile) go to PUT /me/profile; the public profile fields go to
// PUT /lawyers/me, which replaces every field, so the current profile is re-read here and only the edited fields change.

export type ProfileResult = { error: string } | { saved: true } | null;

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");
const fail = (e: unknown, prefix = "") => ({ error: prefix + (e instanceof ApiError ? e.detail : "Something went wrong. Please try again.") });

export async function saveProfile(_prev: ProfileResult, form: FormData): Promise<ProfileResult> {
  const fullName = str(form.get("name"));
  const email = str(form.get("email")).toLowerCase();
  const mobile = str(form.get("phone"));
  if (!fullName) return { error: "Enter your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  if (!mobile) return { error: "Enter your phone number." };

  try {
    await withAuth((token) => api<unknown>("/me/profile", { method: "PUT", body: { fullName, email, mobile }, token }));
  } catch (e) {
    return fail(e);
  }

  // Professional fields are only on the form once the public profile exists.
  if (form.has("primary")) {
    const primary = str(form.get("primary"));
    const languages = [...new Set(str(form.get("languages")).split(",").map((l) => l.trim()).filter(Boolean))];
    if (!primary) return { error: "Your details were saved, but choose a specialization for your public profile." };
    try {
      await withAuth(async (token) => {
        const current = await apiOrNull<MyLawyerProfile>("/lawyers/me", { token });
        if (!current) throw new ApiError(404, "Your public profile isn't live yet.");
        await api<unknown>("/lawyers/me", {
          method: "PUT",
          token,
          body: {
            fee: current.fee,
            bio: str(form.get("bio")) || null,
            education: current.education ?? null,
            chamber: current.chamber ?? null,
            officeAddress: current.officeAddress ?? null,
            city: current.city,
            area: current.area ?? null,
            languages,
            primarySpecialization: primary,
            secondarySpecializations: current.specializations.filter((s) => s !== primary),
          },
        });
      });
    } catch (e) {
      return fail(e, "Your account details were saved, but your public profile wasn't: ");
    }
  }
  refresh();
  return { saved: true };
}

const MAX_PHOTO = 10 * 1024 * 1024;
const PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

/** One photo everywhere: the account photo (top bar) and, once approved, the public profile photo clients see. */
export async function uploadProfilePhoto(form: FormData): Promise<{ error: string } | undefined> {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo first." };
  if (!PHOTO_TYPES.has(file.type)) return { error: "Use a JPG, PNG, WebP or HEIC photo." };
  if (file.size > MAX_PHOTO) return { error: "Photos are limited to 10 MB." };
  const body = () => {
    const data = new FormData();
    data.append("file", file);
    return data;
  };
  try {
    await withAuth((token) => api<unknown>("/me/photo", { method: "POST", body: body(), token }));
  } catch (e) {
    return fail(e);
  }
  try {
    await withAuth(async (token) => {
      if (await apiOrNull<MyLawyerProfile>("/lawyers/me", { token })) await api<unknown>("/lawyers/me/photo", { method: "POST", body: body(), token });
    });
  } catch (e) {
    return fail(e, "Your account photo changed, but your public profile photo didn't: ");
  }
  refresh();
}
