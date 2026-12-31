"use client";

import { useActionState } from "react";
import { LockIcon, MailIcon } from "../icons";
import { SITE } from "../site-url";
import { NO_CONNECTION } from "../reach";
import { type LoginState, logIn } from "./actions";

const field = "w-full rounded-xl border border-line bg-white py-3 pr-3 pl-11 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(
    (prev: LoginState, form: FormData): Promise<LoginState> => logIn(prev, form).catch(() => ({ error: NO_CONNECTION, email: String(form.get("email") ?? "") })),
    null,
  );
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink">Email</span>
        <span className="relative">
          <MailIcon size={20} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input name="email" type="email" autoComplete="email" required defaultValue={state?.email} placeholder="you@example.com" className={field} />
        </span>
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="flex items-center justify-between text-sm font-semibold text-ink">
          Password
          <a href={`${SITE}/login`} className="font-medium text-brand hover:underline">Forgot password?</a>
        </span>
        <span className="relative">
          <LockIcon size={20} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input name="password" type="password" autoComplete="current-password" required className={field} />
        </span>
      </label>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input name="remember" type="checkbox" defaultChecked className="size-4 accent-brand" />
        Remember me
      </label>
      {state?.error && <p role="alert" className="rounded-xl bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#c62828]">{state.error}</p>}
      <button type="submit" disabled={pending} className="rounded-xl bg-brand px-6 py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep disabled:opacity-60">
        {pending ? "Logging in…" : "Log In"}
      </button>
      <p className="text-center text-sm text-body">
        New to WakeelConnect? <a href={`${SITE}/login`} className="font-semibold text-brand hover:underline">Create an account</a>
      </p>
    </form>
  );
}
