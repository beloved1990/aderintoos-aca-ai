# ADERINTOOS ACA AI RC4 — private cloud pilot

This is a new limited cloud frontend/API, with the complete previous local edition in `local/`. Do not upload confidential student records. No live deployment has been performed.

1. Create a Supabase project. Run `supabase/schema.sql` in SQL Editor (it is safe to re-run). Disable public signups in Auth settings; create and confirm your pilot user in Authentication > Users. Do not use a service-role key. The SQL policies restrict records to the authenticated owner; test them with two accounts before using real data. The API additionally restricts access to the configured pilot email.
2. Create a private GitHub repository with this directory as root (not its parent). Never commit real environment files. Import into Vercel as an Other framework project, no build command, output directory `public` (configured in vercel.json).
3. Set the five environment variables listed in `.env.example` (SUPABASE_URL, SUPABASE_ANON_KEY, ACA_PILOT_EMAIL, OPENAI_API_KEY, optional OPENAI_MODEL) in Vercel project settings. Use the Supabase project URL and legacy public anon key, confirmed pilot email and server-only OpenAI key. Deploy. Open the assigned HTTPS URL and sign in. No registration UI is provided. The token stays in memory; reload or expiry requires login again.
4. Test save/reload, sign-out, wrong account rejection, AI draft generation and validation with synthetic records. Verify direct REST access cannot read another user's records. Check provider usage and set spending limits where available. Do not enable public signup.

Cloud edition includes 21 academic draft modes, record storage, keyword retrieval and graph API, seven structured validators. The UI exposes memory save, record list/search/delete, drafts and validation (with synthetic example manifests); graph is API-only. Lists are limited to latest 200 records. No migration of old records, document uploads, vector search, live research discovery UI, scheduling, multi-step orchestration or distributed AI rate limiting yet. Existing local edition retains these earlier local capabilities where implemented. Live SQL/RLS, Vercel, Supabase Auth, browser and AI calls remain unverified. Mock tests are not security certification. Before real use implement durable quotas and verify data protection. Run `npm test` for mock cloud tests; `cd local && npm test` for previous regression suite.

## RC4.1 fixes
- Saving memory and AI drafts failed against real Supabase: PostgREST answers inserts with `201` and an empty body, which the API parsed as JSON. Responses are now read safely, and the mock tests use the real response shape.
- API errors are reported accurately: input problems return 400 with the reason (e.g. missing topic), expired sessions 401, missing record 404, database/AI provider failures 502, missing AI key 503. Previously every failure was a generic 400.
- Delete now confirms the record existed; IDs must be full UUIDs. Search requires a query string.
- The AI call times out at 50 s (inside the 60 s Vercel limit) and is not stored by the provider (`store: false`). DOI checks in publication validation run five at a time so large manifests finish in time.
- `/api/config` returns 503 when unconfigured and the page shows a clear message instead of failing silently. An expired session returns to sign-in.
- UI: Enter-to-sign-in, signed-in identity, readable record list with search and delete, draft text shown after generation, example manifests for every check type.
- `schema.sql` is idempotent. Added `.env.example` and `.gitignore`.
- Local edition: invalid JSON to `/api/research` returns 400 (was 503); the planning action tolerates fenced JSON from the model; `npm run tenant` starts reliably from paths containing spaces; the private workspace shows validation messages instead of a generic error; added `local/.env.example`.
