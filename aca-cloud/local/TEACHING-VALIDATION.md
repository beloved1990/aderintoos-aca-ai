# Teaching validation
Benchmark: undergraduate Web Development (illustrative, not an approved institutional syllabus).

Run `npm test` for the complete regression suite, or `node teaching.test.mjs` for 16 new checks. The standalone `validateAssessment` export accepts a structured assessment with targetMarks, outcomes (ID strings), and questions (id, text, marks, outcomes, bloom, answer, rubric). All questions are assumed compulsory and marks are positive integers. Warnings indicate uncovered outcomes. It is not yet wired to the web interface or AI output parser.

Manual live acceptance: generate a course outline, lecture, timed lesson and 100-mark examination. Review technical correctness against course materials, outcome alignment, accessibility, difficulty, answer accuracy, rubric fairness and institutional policy. Record defects and retest. No live AI or browser test was performed in this cycle.
