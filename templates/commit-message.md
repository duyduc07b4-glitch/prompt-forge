Write a git commit message for the change below, following Conventional Commits.

DIFF SUMMARY:
{{diff_summary}}

Rules:
- Format: `<type>(<scope>): <subject>` — type is one of feat, fix, refactor, docs, test, chore, perf.
- Subject in imperative mood, lowercase, no trailing period, max 72 characters.
- If the change needs explanation, add a body wrapped at 72 characters that says WHY, not what (the diff already says what).
- If there is a breaking change, add a `BREAKING CHANGE:` footer describing the migration.
- Output only the commit message, no commentary.
