"use client";

import { useActionState, useState, useTransition } from "react";
import { ArrowForwardIcon, CallIcon, LanguageIcon, LockIcon, MailIcon, PersonIcon, SaveIcon, ScheduleIcon } from "../icons";
import { reach } from "../reach";
import { keepValues } from "./keep-values";
import { type ProfileResult, saveProfile } from "./profile-actions";
import { resendVerificationEmail, sendPasswordResetLink } from "./settings-actions";

// Settings' live parts: the account fields (saved through PUT /me/profile, the same action as My Profile), the email
// verification resend, and the password reset link.

const field = "w-full min-w-0 rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const row = "flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-3 last:border-0";
const label = "flex w-40 shrink-0 items-center gap-3 text-[15px] font-medium text-ink [&_svg]:text-brand";

export type AccountValues = { name: string; email: string; mobile: string; emailVerified: boolean };

function Status({ result }: { result: { error: string } | { ok: string } | null }) {
  if (!result) return null;
  return "error" in result ? <p role="alert" className="text-sm font-medium text-[#c62828]">{result.error}</p> : <p role="status" className="text-sm font-medium text-[#137a46]">{result.ok}</p>;
}

export function AccountForm({ account }: { account: AccountValues }) {
  const [state, action, saving] = useActionState((prev: ProfileResult, form: FormData) => reach(saveProfile(prev, form)), null);
  const [, startSave] = useTransition();
  const [resend, setResend] = useState<{ error: string } | { ok: string } | null>(null);
  const [sending, startTransition] = useTransition();
  const fields = [
    { id: "display-name", name: "name", label: "Display Name", value: account.name, type: "text", icon: <PersonIcon size={22} /> },
    { id: "account-email", name: "email", label: "Email Address", value: account.email, type: "email", icon: <MailIcon size={22} /> },
    { id: "account-phone", name: "phone", label: "Phone Number", value: account.mobile, type: "tel", icon: <CallIcon size={22} /> },
  ];
  return (
    <form onSubmit={(e) => keepValues(e, action, startSave)} className="px-5 pb-4">
      {fields.map((f) => (
        <div key={f.id} className={row}>
          <label htmlFor={f.id} className={label}>{f.icon}{f.label}</label>
          <input id={f.id} name={f.name} type={f.type} required defaultValue={f.value} className={`${field} flex-1 basis-48`} />
        </div>
      ))}
      {!account.emailVerified && (
        <div className={row}>
          <p className="min-w-0 flex-1 basis-48 text-sm text-ink">Your email address isn&apos;t verified yet.</p>
          <button
            type="button"
            disabled={sending}
            onClick={() => startTransition(async () => setResend(await reach(resendVerificationEmail())))}
            className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint disabled:opacity-60"
          >
            <MailIcon size={18} /> {sending ? "Sending…" : "Resend verification email"}
          </button>
          <div className="w-full empty:hidden"><Status result={resend} /></div>
        </div>
      )}
      {/* shortcut: timezone and language have no backend field, so they aren't saved; add them when the API stores them. */}
      <div className={row}>
        <label htmlFor="account-timezone" className={label}><ScheduleIcon size={22} />Timezone</label>
        <select id="account-timezone" defaultValue="Asia/Karachi" className={`${field} flex-1 basis-48`}>
          <option value="Asia/Karachi">Pakistan (PKT) - UTC +5</option>
          <option value="Asia/Dubai">Gulf (GST) - UTC +4</option>
          <option value="Europe/London">United Kingdom (GMT) - UTC +0</option>
        </select>
      </div>
      <div className={row}>
        <label htmlFor="account-language" className={label}><LanguageIcon size={22} />Language</label>
        <select id="account-language" defaultValue="en" className={`${field} flex-1 basis-48`}>
          <option value="en">English</option>
          <option value="ur">Urdu</option>
        </select>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
        <Status result={state && ("error" in state ? state : { ok: "Changes saved." })} />
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
          <SaveIcon size={18} /> {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

// The backend has no change-password call for a signed-in user; its reset link (emailed to the account) does the job.
export function ChangePasswordButton({ className, labelClass }: { className: string; labelClass: string }) {
  const [result, setResult] = useState<{ error: string } | { ok: string } | null>(null);
  const [sending, startTransition] = useTransition();
  return (
    <>
      <button type="button" disabled={sending} title="Email me a password reset link" onClick={() => startTransition(async () => setResult(await reach(sendPasswordResetLink())))} className={`${className} disabled:opacity-60`}>
        <LockIcon size={18} className="hidden @min-[480px]:block" />
        <span className={labelClass}>{sending ? "Sending…" : "Email Reset Link"}</span> <ArrowForwardIcon size={20} />
      </button>
      <div className="basis-full empty:hidden"><Status result={result} /></div>
    </>
  );
}
