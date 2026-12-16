# ADERINTOOS ACA AI v0.2
Requires Node.js 22+. No npm dependencies. Run `node --env-file=.env server.mjs` after copying `.env.example` to `.env` and adding your API key. Open http://127.0.0.1:3000. Without credentials run `node server.mjs` to use local academic modules. OpenAI requests may incur charges. OpenAlex may require an API key. Academic records remain in browser localStorage; profile is sent only when opted in. Existing records transfer only if browser origin is unchanged. Tool results are metadata, not full-text evidence. This is a local single-user prototype, not safe for public deployment without authentication, rate limits and privacy controls. Do not enter confidential student data. No live API calls have been tested.

## Version 0.3
Knowledge Base supports pasted text and TXT/MD/CSV imports. Documents are stored in data/knowledge.json on the local server. Retrieval uses overlapping text chunks and keyword matching, not embeddings. Enable the knowledge checkbox to send relevant excerpts to OpenAI. PDF and DOCX extraction, OCR, semantic retrieval and conversational memory are not implemented. Extract text from those files manually first. Back up data/ and retain the same browser origin for existing browser records. Local single-user only; no authentication or encryption at rest. Do not upload confidential student records. Delete documents through the library. Never commit .env or data/.

## V0.4 Research Agent
Open Research Agent to search OpenAlex, save or remove papers, select up to eight saved papers and generate a literature review with the configured AI model. Export the result as plain text. Search and AI review are user-triggered, not scheduled. Metadata and abstracts are not full-text evidence; verify all citations and gaps independently. The local library is stored in data/research.json. Keep the server private. Back up the data directory before upgrading. No live credentials are bundled.

## Version 0.5: Teaching and Publication Agents
Use the new navigation modules to generate lecture notes, curricula, lesson plans, exams and marking schemes, manuscript drafts, journal selection guidance, references and reviewer responses. Drafts can be exported or saved to existing local academic records. Optional profile and knowledge sharing are explicit. All outputs require lecturer review. No submission or grading is automated. Journal indexing and fees are not independently verified. Existing local browser records remain under the same storage key; back up the data directory before upgrading.

## V0.6 Career Agent

Select Career Agent for promotion readiness, academic CV, five-year planning, annual performance and professional development drafts. Paste your institution's actual promotion criteria and evidence in the context field, or opt into knowledge retrieval. Review all results manually; the agent cannot certify eligibility. Save drafts to Career records or export as text. Existing browser records and local data are retained when using the same origin and data directory. AI requests require credentials and transmit selected context to the provider. No automatic promotion scoring or institutional policy verification is implemented.

## Version 0.7: Funding and Supervision

Adds Funding and Supervision record pages (title, notes, target date, completion) and eight AI workflows. Existing browser records are migrated by adding missing arrays. Funding calls must be supplied manually; no live grant database is connected. Use anonymous student codes and redact personal information before AI submission. Drafts can be exported or saved to the relevant record page. Local records are not encrypted; do not store confidential student data. Back up existing browser records and server data before upgrading. No automatic notifications or external submissions.

## V0.8 Workflow Centre
Choose one of six predefined multi-agent plans, enter an objective, and create a plan. Approve execution explicitly. Each role receives prior draft outputs, and each completed step is saved in data/runs.json. Failed or interrupted runs can resume from the last saved step. Review the final draft before accepting it. Acceptance is local only; no external submission occurs. Runs are sequential and one operation at a time. The briefing uses supplied information, not live calendars. No scheduler or automatic notifications yet. Local files are not encrypted; do not submit confidential information. AI calls require credentials and may incur costs. Back up data and retain .env when upgrading.

## Version 0.9: private local security
Set ACA_PASSWORD in .env to a unique password of at least 16 characters. Start as before and use the browser authentication prompt: username `lecturer`, password your configured value. The server binds to loopback only. Do not expose it to a network or reverse proxy. Browser localStorage records are not protected by server authentication or encrypted; use a dedicated OS/browser account. Server JSON files and audit logs are not encrypted. Audit records contain request method, path and status, not request bodies. A global 60-request/minute limit applies. Inline scripts remain permitted for compatibility. No automated scheduler or monetary budget enforcement is included. Back up the data directory and export browser records separately where possible; never commit .env. Run `node security.test.mjs` and `node orchestration.test.mjs`. Live API and browser tests remain necessary.

## V1.0 local release
Use Node 22+, copy `.env.example` to `.env`, set a unique password of at least 16 characters and your API key, then `npm start`. No npm dependencies are required. `npm test` runs the offline unit tests. Open http://127.0.0.1:3000 (username lecturer). Automation creates daily or weekly briefing plans awaiting approval, not AI calls. The server must be running; missed intervals coalesce into one plan after restart. A crash between plan creation and schedule persistence may duplicate a plan. No notifications. The schedule uses elapsed 24-hour or 7-day intervals, not fixed calendar times.

Stop the server before running `node backup.mjs backup /path/to/new-backup-directory`. To restore, first move the existing data directory aside, then run `node backup.mjs restore /path/to/backup-directory`. The destination must not exist. Browser localStorage is not included; use the existing browser export where available. Backups are plaintext and must be protected. Do not expose this loopback-only prototype publicly. No TLS, multi-user isolation, encryption at rest, or live provider validation is included. Do not use confidential student data.

## V1.1 Academic command centre

The interface now groups navigation by workspace, records, knowledge, agents and automation. Overview includes clickable record counts, completion counts, pending tasks, agent shortcuts and live server configuration status. A collapsible mobile menu and persistent light/dark preference are provided. Existing browser storage keys and server APIs are unchanged. Start with `npm start` as before.

Validation: frontend syntax and existing security, orchestration and scheduler tests passed. Browser integration testing was blocked by the execution environment's localhost browser policy; live AI and visual usability remain unverified. Local-only deployment and unencrypted storage limitations remain unchanged.

## V2.0 release candidate
This is a single-user local release candidate, not a commercial SaaS. Start as before with Node 22 and npm start. Open Advanced workspace in the header. New records support memory, funding notes, events, contacts, documents and publications. Keyword retrieval and title-mention graph are heuristic, not embeddings or verified semantic relationships. Ask with memory and propose agent plan use the configured AI; custom plans are validated against a role allowlist, append quality review and require approval in Workflow Centre. Calendar export is all-day ICS; email opens a draft in the local mail client; JSON exports records. No automatic email or calendar writes. Funding records are manually supplied; existing OpenAlex/Crossref tools remain available.

Optional PostgreSQL: install dependencies with npm install, set DATABASE_URL to a PostgreSQL connection string. The new records table is created on startup; older records, audit, runs and schedules remain in their original storage. PostgreSQL has not been live tested. Workspace keys partition the new record store, but HTTP access is deliberately fixed to personal; no multi-user login or tenant authorization is implemented. Tier definitions are illustrative only; no payments or subscription enforcement. No automated migration. Export old browser data separately; stop server before backing up local data, and use pg_dump separately for PostgreSQL. Do not store confidential data or expose the service publicly. No TLS termination, cloud deployment, live AI or browser QA has been completed.

Run npm test for security, orchestration, scheduler and platform unit tests. Dockerfile is a local container deployment scaffold, not a production configuration. Use a host network on Linux to reach the loopback-bound service; otherwise run directly on host.

## RC2: experimental account-scoped records API

The existing single-user application is unchanged. A separate loopback-only API
provides invitation-based registration, scrypt password hashes, one-hour bearer
sessions, logout and account-scoped advanced records. Set ACA_INVITE to a random
secret of at least 24 characters in .env, then run `npm run tenant`.
Use JSON POST /register with email, password (16–128 characters), invite;
POST /login with email and password returns a token. Send Authorization: Bearer
TOKEN for GET /records, POST /records (actions add, remove, search, graph),
and POST /logout with an empty JSON object. Workspace identity is derived from
session, never request body. Do not expose this API publicly. No browser UI,
password reset, email verification, billing, or tenant-scoped academic agents
are implemented. Sessions are in memory and lost on restart. Account metadata
is local JSON even with optional PostgreSQL records. Use a separate data directory
for production migration; do not run multiple writers against the same files.
Run npm test for regression and account isolation tests. Live PostgreSQL, AI,
TLS and browser testing are outstanding.

## RC3 private academic workspace
Run `npm run tenant` with ACA_INVITE (24+ characters) and OPENAI_API_KEY in .env. Open http://127.0.0.1:3001, register with the invitation and sign in. The separate local service offers 21 academic draft workflows, account-scoped memory and saved draft history. Tokens are held in page memory; reload requires sign-in. The legacy app remains separate. Memory notes may be sent to the AI provider when generating drafts. Do not enter confidential student data. The AI provider is mocked in tests; live API, browser interactions and PostgreSQL remain unverified. Multi-step orchestration is not yet tenant-enabled. No public deployment: local HTTP only, no TLS, encryption at rest or billing. 

## Research validation update
The personal edition now exposes POST /api/research with JSON {"action":"verify","doi":"10.1186/s41239-019-0171-0"}. The Master Agent DOI tool uses the same validator. A metadata_found status confirms a matching Crossref record only, not the accuracy of claims or peer review. not_found means Crossref did not return a record, not necessarily that a DOI is fabricated. Run npm test for mocked citation checks and regression tests. Live Crossref testing was blocked by DNS resolution in the test environment. OpenAlex and OpenAI live tests remain outstanding. No commercial features added.

## Teaching validation edition
See TEACHING-VALIDATION.md and teaching-test-results.txt. The standalone assessment validator checks structured compulsory-question exams; it does not automatically validate free-text AI output.

## Publication validation
Run `npm test` for the new standalone manuscript manifest validator. See PUBLICATION-VALIDATION.md for scope and limitations.

## Comprehensive validation
See COMPREHENSIVE-VALIDATION.md for structured checks and live acceptance plan. Commercial work paused.
