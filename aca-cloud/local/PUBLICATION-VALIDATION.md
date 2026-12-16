# Publication Agent validation

18 new automated checks passed; npm test exited 0. DOI metadata responses in these tests are synthetic. The standalone publication.mjs module accepts a manifest with references (id, title, year, optional doi) and claims (text, kind: literature/original_result/proposal, references: array of IDs, evidence: optional locator). The ok field means no detected structural errors, not publication readiness. Warnings require review. No DOI is not necessarily an error. A locator does not prove evidence exists. The module does not parse manuscript prose, check author metadata, assess plagiarism, format APA/IEEE, verify journal indexing, or validate live AI. It is not wired to the UI.

## Manual pilot
Use an anonymised manuscript with actual data, a reference list, and reviewer comments. Verify each cited source against the full text, compare every result against original data, review authorship and ethics, check journal requirements and citation style, and confirm each claimed revision against the revised manuscript. Reject fabricated evidence or unresolved critical errors. Record findings before approval.
