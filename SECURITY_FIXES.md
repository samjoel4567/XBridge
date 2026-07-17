# What was fixed in this copy

This is the same XBridge app with the UI completely untouched, but with the
following issues from the security review fixed:

## Critical
- **Removed the live Gemini API key** that was committed in `Backend/.env`.
  The file now contains a placeholder — put your own key in
  `Backend/.env` (see `Backend/.env.example`). **You should still rotate/
  revoke the original exposed key in Google AI Studio if you haven't.**
- **Reinitialized git history.** The previous repo's history permanently
  contained the real API key and real uploaded resume files. There was no
  way to "fix" that history in place, so this copy ships without a `.git`
  folder — start a fresh `git init` when you're ready, now that the
  sensitive files are gitignored.
- **Removed committed user resume files** from `Backend/uploads/` (real
  personal data that had no business being in source control).
- **Added `.gitignore` files** (root + Backend) so `node_modules/`, `.env`,
  and `uploads/` can never be committed again.
- **Fixed the shared-profile data leak.** The backend used to store one
  single in-memory profile object for *all* visitors — meaning two people
  using the app at once would silently overwrite each other's data. It's
  now keyed per-browser via an httpOnly session cookie
  (`Backend/src/middleware/sessionMiddleware.mjs` +
  `Backend/src/models/profileModel.mjs`). No UI change — this is invisible
  plumbing (`axios.defaults.withCredentials = true` in `main.jsx` is the
  only frontend change).

## High
- **Restricted file uploads** (`resumeRoutes.mjs`): only `.pdf/.doc/.docx/.txt`
  are accepted now, with a 10MB size cap, instead of any file of any size.
- **Locked down CORS** to a single configurable origin
  (`FRONTEND_ORIGIN` in `.env`, default `http://localhost:5173`) instead of
  allowing any website to call the API.
- **Whitelisted profile fields** on update instead of blindly spreading
  `req.body` into stored state (prevents injection of arbitrary/unexpected
  keys).
- **Added rate limiting** on `/api/chat` and `/api/resume` (60 requests /
  15 min) since these call the paid Gemini API.

## Medium
- **Removed `savedPath` from the resume upload response** (was leaking
  server filesystem paths to the client).
- **Removed `Backend/src/getresponse.js`**, an unused dead-code file with
  odd hardcoded prompt-injection-style instructions that wasn't wired into
  the app anywhere.
- **Removed the bogus `"from"` npm dependency** from `Backend/package.json`.
- **Added `helmet`** for standard security response headers, and request
  body size limits (2MB) to reduce payload-based abuse.

## Not changed (by design, per your request)
- No visual/UI/CSS changes anywhere.
- The login page is still a demo-only flow (any input navigates to
  onboarding) — real authentication is a bigger feature, not just a bug
  fix, so it was left as-is. Per-user data isolation is now handled at the
  session-cookie level regardless of login state.
- Mock data fallbacks (LinkedIn/LeetCode/GitHub simulated stats) are
  unchanged — they're intentional demo behavior when no real API key or
  network is available.

## Before running
```bash
cd Backend
cp .env.example .env   # then put your real Gemini API key in .env
npm install
npm run dev

cd ../Frontend
npm install
npm run dev
```
