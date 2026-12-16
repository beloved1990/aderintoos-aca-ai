# Comprehensive academic validation edition

Commercial work paused. Run `npm test` using Node 22. The included log records actual local tests. All data are synthetic. No external AI credentials are required for tests.

## Private workspace
Copy .env.example to .env, set ACA_INVITE (24+ characters), then npm run tenant. Open http://127.0.0.1:3001. Register and sign in. Structured academic validation accepts JSON manifests. The existing personal edition remains separate. Checks are not automatically applied to AI drafts.

## Example manifests
Career: {"policySource":"Synthetic policy","criteria":[{"name":"Papers","minimum":5,"actual":4,"evidence":"Synthetic CV"}]}
Funding: {"callSource":"Synthetic call","deadline":"2027-01-01","asOf":"2026-12-16","eligibility":"eligible","eligibilityEvidence":"Synthetic call","currency":"NGN","limitMinor":1000,"costs":[{"name":"Materials","amountMinor":900}]}
Supervision or administration: {"anonymised":true,"tasks":[{"id":"1","title":"Review","owner":"Lecturer","due":"2027-01-01"}]}
Quality: {"findings":[{"description":"Missing evidence","severity":"critical","status":"open"}]}
Teaching and publication: see existing validation protocols and test fixtures.

An ok result means structural checks passed, not that eligibility, promotion, factual accuracy or privacy has been established. Career status is per numeric criterion; funding uses integer minor currency units and user-supplied assessment date; anonymisation is self-attested. Quality findings are supplied by the reviewer, not discovered automatically.

## Live acceptance plan
1. Research: retrieve real papers, independently verify metadata and claim support.
2. Teaching: review a real syllabus, run code examples, moderate assessment and marking scheme.
3. Publication: compare every claim to source or actual research data; check journal requirements.
4. Career: use actual approved institutional policy and documented achievements; compare with human assessment.
5. Funding: use an official current call; verify eligibility, deadline, budget and currency.
6. Supervision: use synthetic or anonymised proposal; review methodology and ethics.
7. Administration: compare action list against actual commitments and deadlines.
8. Quality: seed known defects and measure detection and false positives; human review required.
9. Chief agent: run personal edition research-to-publication workflow; inspect approval, intermediate drafts and recovery.
10. Digital twin: test retrieval relevance, persistence, account separation and backup recovery using synthetic records.
11. Browser/mobile: exercise registration, login, draft creation, validation, logout and session expiry; check keyboard and small screen usability.
12. Live PostgreSQL and security: test migrations, backup restore, concurrent access and independent security review before sensitive data.

Suggested acceptance: at least 80% on accuracy, evidence, completeness, usefulness and integrity, with zero critical defects. No live academic quality or production security certification is claimed.
