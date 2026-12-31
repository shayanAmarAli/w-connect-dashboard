# WakeelConnect — dashboard

The logged-in dashboards (advocate now, client later), built from the mockups in
`website-dashboard-design/` (screens 12–60; see `docs/README.md` there). The public website is a separate project,
`wakeel-connect-home`; links that leave the dashboard go to it.

**Stack:** Next.js 16.5.3 (App Router), React 19, TypeScript, Tailwind CSS 4, the same versions as the website.

```bash
npm install
npm run dev -- -p 3300      # http://localhost:3300 (the website runs on 3200)
npm run build && npm start -- -p 3300
```

Where the mockups offer several designs, the chosen version is listed in
`website-dashboard-design/docs/design-variants.md`.

`NEXT_PUBLIC_SITE_URL` sets the website's address for those links (default `http://localhost:3200`).
`WAKEEL_API_URL` sets the backend (`wakeel-connect-backend`) base URL (default `http://localhost:8080/api/v1`).

## Login and API

- **Login:** `/login` signs in with the backend's email and password login (signup and password reset stay on the website).
  The session is the backend's tokens in httpOnly cookies, with the same names as the website, so on one host a login on
  either app signs in to both. Lawyers land on `/advocate`, everyone else on `/client`. Demo logins (dev backend, password
  `wakeel123`): `ayesha@demo.wakeelconnect.com` (advocate), `sara@demo.wakeelconnect.com` (client).
- **Data:** pages read the API in Server Components; writes are Server Actions. The browser never calls the backend.
  `src/proxy.ts` sends signed-out visitors to `/login` and refreshes an expired access token.
- **Without an API yet:** Reports & Analytics, Favorites, Help & Support, client details, the advocate's own booking form,
  notification and language preferences, two-factor login, video meetings and a few file actions. These keep sample data
  or show an "isn't available yet" notice; each is marked in the code with a `// shortcut:` comment.

## Structure

```
src/app/advocate/                       advocate dashboard: every screen 31–60 (see the route list below)
src/app/client/                         client dashboard: every screen 12–30
src/lib/api/                            backend client (http.ts) and one module per area: response types and reads
src/lib/session.ts                      login cookies, the signed-in user, authed() for reads, withAuth() for actions
src/proxy.ts                            login redirect and access-token refresh for /advocate and /client
src/components/*/…-actions.ts           Server Actions (writes), one file per area
src/components/top-bar.tsx              logo, website nav, bell, signed-in user
src/components/dashboard/ui.tsx         shared parts: page banner, card, chips, stat card, quick actions, tips, Need Help?
src/components/dashboard/sidebar.tsx    grouped sidebar for both dashboards; footer.tsx is the slim footer
src/components/dashboard/*.tsx          advocate feature components (one file per feature)
src/components/dashboard/*-data.ts      sample data still used where the API has no equivalent
src/components/client/                  client feature components and client-data.ts
src/components/icons.tsx                Material Symbols Rounded, inline SVG
public/images/                          generated banner photo, portraits (people/), support figure (support/)
```

**Advocate routes:**

| Area | Routes |
|---|---|
| Overview | `/advocate`, `/advocate/reports` |
| Cases and clients | `/advocate/cases`, `/advocate/cases/[id]`, `/advocate/clients`, `/advocate/clients/[id]`, `/advocate/clients/[id]/communication` |
| Requests and appointments | `/advocate/requests`, `/advocate/requests/[id]`, `/advocate/appointments`, `/advocate/appointments/[id]`, `/advocate/appointments/book` |
| Schedule | `/advocate/calendar`, `/advocate/availability`, `/advocate/availability/slot` |
| Communication | `/advocate/messages`, `/advocate/notifications`, `/advocate/documents`, `/advocate/documents/[id]` |
| Money | `/advocate/earnings`, `/advocate/earnings/history`, `/advocate/payouts`, `/advocate/payouts/withdraw` (→ `/confirm` → `/done`) |
| Account | `/advocate/profile`, `/advocate/reviews`, `/advocate/verification` (→ KYC `/submit`, `/status`, `/resubmit`), `/advocate/settings`, `/advocate/settings/notifications` |

**Client routes:**

| Area | Routes |
|---|---|
| Overview | `/client` |
| Legal | `/client/briefs`, `/client/briefs/[id]`, `/client/appointments`, `/client/consultations`, `/client/favorites` |
| Communication | `/client/messages`, `/client/notifications`, `/client/documents`, `/client/documents/[id]` |
| Payments | `/client/payments`, `/client/payments/[id]` |
| Learn & support | `/client/guides`, `/client/support`, `/client/support/new`, `/client/support/tickets/[id]` |
| Account | `/client/reviews`, `/client/settings`, `/client/settings/security` |

## Not built yet

- **Official logos still needed:** JazzCash, Easypaisa, PayFast, HBL and WhatsApp. They're shown as text with a generic icon.
