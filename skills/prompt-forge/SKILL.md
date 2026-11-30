---
name: prompt-forge
description: Keep AI prompts as versioned plain-text templates with double-brace variables instead of losing them in chat history. List templates and the variables each one needs, render a finished prompt by filling variables from the command line, and lint templates for missing or extra variables before use, with a starter library of professional templates included. Use when a proven prompt should be reused, shared with a team as files, or checked in scripts and CI. Never use it to execute prompts against a model, since it only renders text and never calls any AI service.
---

# prompt-forge

`prompt-forge` treats prompts like code: plain-text files
with `{{variables}}`, kept in a folder you can version with
git, rendered from the command line, and linted so a
template never reaches the model with a placeholder still
in it. The file name is the template name; templates are
just `.md`/`.txt` files.

It ships a starter library of professional templates,
written for real work: `code-review` (prioritised PR review
that must cite failure scenarios), `debug-error`
(root-cause analysis with ranked alternatives),
`screenplay-scene` (short-drama scenes with hooks),
`translate-ja-vi` (Japanese to Vietnamese translation with
official-term and number-format rules), `commit-message`
(Conventional Commits) and `explain-code` (plain-language
explanations with analogies).

Requires Node.js ≥ 18. Zero dependencies, fully offline. Not
on npm — run it in place from a clone of the repository (the
`npx prompt-forge` form in the README only works once the
package is published; from a clone use the
`node src/cli.js` form below).

## When to use

- Reusing a proven prompt without retyping it from an old
  chat thread — render it with fresh variables and paste
  the result into any AI tool.
- Sharing a prompt library with a team as a git repo of
  plain files.
- Checking templates in scripts or CI — `lint` exits 1
  when a checked template has missing variables, so a
  broken render is caught before it reaches a model.

## When NOT to use

- Running prompts against a model — prompt-forge only
  renders text; it never calls any AI service, API or
  otherwise.
- As a secrets store — templates and rendered prompts are
  plain text files; keep credentials out of both.
- Managing chat conversations or model settings — it knows
  nothing about providers, models or parameters.

## Commands

Run from the repository clone:

```bash
node src/cli.js list [--dir <templates-dir>]
node src/cli.js render code-review --var language=TypeScript --var context="payments service, PCI scope" --var diff="$(git diff main...HEAD)"
node src/cli.js render code-review --var language=TypeScript --var context="…" --var diff="…" -o prompt.txt
node src/cli.js lint code-review --var language=TypeScript
node src/cli.js lint --all --dir ./my-prompts
node src/cli.js --version        # 0.1.0
node src/cli.js --help           # help
```

Template lookup order: `--dir`, then `./templates` when it
exists in the working directory, then the templates bundled
with the package. Your own templates live in any folder of
`.md`/`.txt` files; write `{{like_this}}` wherever a value
should be filled in.

Exit codes, verified below: `lint` exits `1` when a checked
template has missing variables, `0` otherwise (extra,
unused variables are reported but do not fail). `render`
with a missing variable, an unknown template name and other
usage errors exit `2` with the reason on stderr.

## Verified behavior (smoke-tested 30/11/2026, fictional data)

- `list` on the bundled library printed all six templates
  with their variables, e.g. `code-review — vars: context,
  diff, language` and `translate-ja-vi — vars: domain,
  text, tone`.
- `render code-review` with fictional values printed the
  finished prompt with every `{{variable}}` filled;
  rendering with two variables missing exited 2 with
  `Missing variable(s): context, diff` on stderr — a
  half-filled prompt is never printed.
- `lint code-review` with no variables reported
  `MISSING VARS` with the full needs/missing lists and
  exited 1; with all variables plus one bogus variable it
  reported `ok`, listed the extra variable as unused, and
  exited 0.
- `lint --all` checked all six bundled templates and
  exited 1 (each needs variables none of which were
  provided).
- An unknown template name exited 2 with
  `template not found` on stderr.
- A custom folder worked end to end: a fictional
  `haiku.md` template in `--dir ./my-prompts` was listed
  with its variables, rendered to the finished sentence,
  and written to a file with `-o` (`wrote out.txt`).
- Library calls verified: `extractVars` listed both
  variables of a sample template, `render` filled them and
  threw on a missing one, and `lintTemplate` returned
  `{vars, missing, extra}`.

## Library use

```js
import { extractVars, render, lintTemplate, loadTemplates, findTemplate } from './src/prompts.js';

extractVars('Hi {{name}}, re: {{topic}}');        // ['name', 'topic']
render('Hi {{name}}', { name: 'An' });            // 'Hi An' — throws on missing variables
lintTemplate('Hi {{name}}', { other: 'x' });      // { vars: ['name'], missing: ['name'], extra: ['other'] }
```

## Limitations

Honest list:

- Rendering is plain single-pass substitution only — no
  conditionals, loops or default values for variables.
- `lint` reports extra variables but does not fail on
  them; only missing variables set the exit code.
- One flat folder per library — no subfolder namespaces,
  and the first matching directory in the lookup order
  wins outright (no merging of folders).
- It renders prompts; what a model does with the result is
  out of scope.
