import { NextResponse, type NextRequest } from "next/server";
import { ACCESS, REFRESH, REMEMBER, REFRESH_MAX_AGE, accessMaxAge, cookieOptions, refreshTokens } from "@/lib/session";

// Runs before the dashboards render. A visitor with no session goes to the login page; an expired access token (its
// cookie is gone) is refreshed once here and saved, so the page and every call in it use the fresh token. Roles and the
// backend's own checks still apply in the pages (requireUser) and the API.
export async function proxy(request: NextRequest) {
  const access = request.cookies.get(ACCESS)?.value;
  const refresh = request.cookies.get(REFRESH)?.value;
  if (access) return NextResponse.next();

  const toLogin = () => {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  };
  if (!refresh) return toLogin();

  let result;
  try {
    result = await refreshTokens(refresh);
  } catch {
    // Backend unreachable: let the page render and show its own error instead of logging the user out.
    return NextResponse.next();
  }
  if (!result) {
    const res = toLogin();
    res.cookies.delete(ACCESS);
    res.cookies.delete(REFRESH);
    res.cookies.delete(REMEMBER);
    return res;
  }

  request.cookies.set(ACCESS, result.accessToken); // updates the request's Cookie header for this render
  const res = NextResponse.next({ request: { headers: request.headers } });
  const keep = request.cookies.get(REMEMBER)?.value !== "0";
  res.cookies.set(ACCESS, result.accessToken, { ...cookieOptions, ...(keep && { maxAge: accessMaxAge(result) }) });
  res.cookies.set(REFRESH, result.refreshToken, { ...cookieOptions, ...(keep && { maxAge: REFRESH_MAX_AGE }) });
  return res;
}

export const config = { matcher: ["/advocate/:path*", "/client/:path*"] };
