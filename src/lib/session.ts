import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { api, ApiError } from "./api/http";
import type { AuthResult, User, UserRole } from "./api/types";

// The login session: the backend's JWTs in httpOnly cookies, so page scripts can never read them. Same cookie names and
// rules as the website (wakeel-connect-home/src/lib/session.ts), so on one host a login on either app signs in to both.
// The access token lives 15 minutes, the refresh token 30 days. Refresh tokens are stateless on the backend (signature
// check only, no rotation), so refreshing without saving is safe. src/proxy.ts refreshes an expired access token before
// the page renders; a render that still meets a 401 refreshes in memory for that request.
// shortcut: logout only clears the cookies; the backend has no token revocation, so an issued token stays valid until it
// expires. Add a revoke call if the backend gains one.

export const ACCESS = "wc_at";
export const REFRESH = "wc_rt";
// "0" when the user unticked Remember Me, so refreshes keep the session cookies browser-session only.
export const REMEMBER = "wc_rm";
export const REFRESH_MAX_AGE = 30 * 24 * 60 * 60;

export const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };

/** Seconds the access cookie lives: just under the token's own lifetime, so an expired token is simply absent. */
export const accessMaxAge = (result: AuthResult) => Math.max(60, result.accessTokenExpiresInSeconds - 30);

/** Server Actions only (cookies can't be set while a page renders). Omitted, `remember` keeps the choice made at login. */
export async function saveSession(result: AuthResult, remember?: boolean) {
  const jar = await cookies();
  const keep = remember ?? jar.get(REMEMBER)?.value !== "0";
  jar.set(ACCESS, result.accessToken, { ...cookieOptions, ...(keep && { maxAge: accessMaxAge(result) }) });
  jar.set(REFRESH, result.refreshToken, { ...cookieOptions, ...(keep && { maxAge: REFRESH_MAX_AGE }) });
  if (keep) jar.delete(REMEMBER);
  else jar.set(REMEMBER, "0", cookieOptions);
}

/** Server Actions only. */
export async function clearSession() {
  const jar = await cookies();
  jar.delete(ACCESS);
  jar.delete(REFRESH);
  jar.delete(REMEMBER);
}

export async function refreshTokens(refreshToken: string) {
  try {
    return await api<AuthResult>("/auth/refresh", { method: "POST", body: { refreshToken } });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null; // expired or invalid: treat as logged out
    throw e;
  }
}

// One refresh per request at most, shared by every call in the render.
const refreshedToken = cache(async () => {
  const refreshToken = (await cookies()).get(REFRESH)?.value;
  return refreshToken ? ((await refreshTokens(refreshToken))?.accessToken ?? null) : null;
});

/**
 * Runs an authenticated backend call while a page renders. Uses the access token, refreshing in memory (not saved) when
 * it is missing or rejected, and retries once. With no usable session it sends the visitor to the login page. Reads
 * cookies, so callers must sit behind <Suspense> (the dashboards' loading.tsx).
 */
export async function authed<T>(call: (token: string) => Promise<T>): Promise<T> {
  const access = (await cookies()).get(ACCESS)?.value;
  if (access) {
    try {
      return await call(access);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 401)) throw e;
    }
  }
  const token = await refreshedToken();
  if (!token) redirect("/login");
  return call(token);
}

/** The signed-in user, or null. Memoized per request, so the shell and the page share one lookup. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  if (!jar.has(ACCESS) && !jar.has(REFRESH)) return null;
  try {
    return await authed((token) => api<User>("/me", { token }));
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  }
});

/**
 * The signed-in user for a dashboard: sends visitors without a session to the login page, and a signed-in user without
 * the role to their own dashboard. The backend enforces roles too; this only routes.
 */
export async function requireUser(role?: UserRole): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect(homeFor(user));
  return user;
}

/** Lawyers land on the advocate dashboard, everyone else on the client one. */
export const homeFor = (user: Pick<User, "role">) => (user.role === "lawyer" ? "/advocate" : "/client");

/**
 * Runs an authenticated backend call from a Server Action: uses the access token, refreshing (and saving) it when it is
 * missing or rejected, and retries once. Throws ApiError(401) when there is no usable session.
 */
export async function withAuth<T>(call: (token: string) => Promise<T>): Promise<T> {
  const jar = await cookies();
  let access = jar.get(ACCESS)?.value;
  const refreshToken = jar.get(REFRESH)?.value;

  const renew = async () => {
    const result = refreshToken ? await refreshTokens(refreshToken) : null;
    if (!result) {
      await clearSession();
      throw new ApiError(401, "Your session has ended. Please log in again.");
    }
    await saveSession(result);
    return result.accessToken;
  };

  if (!access) access = await renew();
  try {
    return await call(access);
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 401)) throw e;
    return call(await renew());
  }
}
