# Private preview on Vercel

Import the GitHub repository **once**, at the repository root, using the Vite preset.
Use Node.js 22.x and leave build, install and output overrides disabled. The root
[configuration](../vercel.json) installs both lockfiles, generates Prisma on the
build machine, compiles Express and builds the frontend. The [function](../api/index.js)
uses the same origin as the browser. Do not deploy the frontend or backend folders separately.

## Before enabling traffic

- Confirm the owner account already exists. Change the application password if it was ever
  shared or used as a demo password. This is separate from the Supabase database password.
  Registration is closed. Old sessions require a fresh login.
- In Vercel project settings set server variables as sensitive for Production. Keep secrets
  out of Git and out of all VITE_ variables. Do not give untrusted PR previews production credentials.
- Set DATABASE_URL to the Supabase transaction pooler (6543) and DIRECT_URL to the session
  pooler (5432). Keep passwords URL encoded. Check schema compatibility separately; the build
  never runs migrations or seeds. Use a different database for previews.
- Set JWT_SECRET to a new random secret (at least 32 characters). Generate locally with
  `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`.
  Use the platform's production NODE_ENV. Keep API_PREFIX at /api. Leave CLIENT_URL,
  CORS_ORIGINS, TRUST_PROXY_HOPS and VITE_API_BASE_URL unset for the single-project layout.
- Set GEMINI_API_KEY for AI; DEEPGRAM_API_KEY and ELEVENLABS_API_KEY for voice.
  Supply a reachable HTTPS JUDGE0_API_URL and JUDGE0_API_KEY for code execution.
  Local Docker addresses are not reachable from Vercel. For checkout configure
  RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and the matching public VITE_RAZORPAY_KEY_ID.
- Check the chosen Vercel plan's limits. This configuration allows 60 seconds per request.
  Keep PDF and audio uploads under 4 MB, allowing room for multipart overhead.
  In-process rate limiting is per instance. Configure shared rate limits on the platform
  for login, refresh, AI and execution before broad exposure.

## Verification

Run `npm run build:vercel` then `npm run test:production` after installing both lockfiles.
Also run `npm test`, `npm run test:ui` (Chrome) and the backend Vitest suite.
The production smoke test uses synthetic account data, not real credentials.

After deployment check /health/live and /health/ready, then open /dashboard in a private
window. Expect a redirect to /auth, not a cached workspace. Verify owner login, reload,
sign-out, report persistence and a direct link to /notes. Test AI, microphone, PDF parsing,
and code execution with non-sensitive examples. Test checkout only in payment test mode.
Do not promote a failed preview. Roll back using Vercel's prior known-good private deployment,
not a pre-restriction build.
