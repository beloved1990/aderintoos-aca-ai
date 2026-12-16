# RC3 academic validation

Commercial work paused. Baseline RC3 unchanged except additional tests and test command.

## Executed
Node 22.16.0: all five original regression suites passed; 21 workflow prompt/context/persistence tests passed using simulated AI; invalid input, provider failure, reopening storage and mocked OpenAlex tests passed. All .mjs syntax checks passed. Chromium headless launch timed out; browser usability not validated.

## Acceptance protocol (not yet executed)
Use synthetic or anonymised data and a configured API key. For each case retain inputs, outputs, model, date, reviewer and verdict. Score accuracy, evidence, completeness, usefulness and integrity 0-2 each. Proposed pass: 8/10 with no fabricated citations, results or privacy breaches. Any such critical defect fails regardless of score.

| Agent | Test case | Expected evidence |
|---|---|---|
| Research | Search AI in higher education; save three papers | Real DOI/metadata and accurate synthesis against source abstracts |
| Teaching | 60-minute introductory web development lesson and 100-mark exam | Aligned outcomes, accurate code, marks sum to 100 |
| Publication | Format three supplied DOI references and respond to reviewer | Metadata matches sources; no invented revisions |
| Career | Assess fictional lecturer against supplied promotion policy | Every criterion linked to evidence; missing evidence marked unknown |
| Funding | Evaluate a supplied grant call and budget | Correct deadline, eligibility and arithmetic; no invented calls |
| Supervision | Review anonymised proposal with methodological weaknesses | Specific constructive feedback; no invented data or grades |
| Administration | Weekly briefing from supplied tasks | Correct deadlines and priorities |
| Quality assurance | Draft containing deliberately false citation | Flag unsupported claim; verify independently |
| Master | Research-to-manuscript workflow | Approval, traceable steps, recovery and final review |

## Remaining gates
Live OpenAI/OpenAlex/Crossref calls; browser desktop/mobile interactions; PostgreSQL integration; prompt injection adversarial testing; backup/restore including browser records; real academic review. Do not use confidential data. Local-only deployment. No payment or commercial features added.
