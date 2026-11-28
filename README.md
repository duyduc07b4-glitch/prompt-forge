# prompt-forge

**Your best prompts, kept as templates — not buried in chat history.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

Everyone who works with AI seriously ends up with a handful of prompts that took real iteration to get right — the code review prompt that finally stops the model padding its answers, the translation prompt that handles official Japanese terms correctly. Then those prompts rot inside old chat threads, get retyped from memory, and slowly degrade.

`prompt-forge` treats prompts like code: plain-text files with `{{variables}}`, kept in a folder you can version with git, rendered from the command line, and linted so a template never reaches the model with a placeholder still in it.

## Features

- **`list`** — every template and the variables it needs, at a glance
- **`render`** — fill `{{variables}}` from `--var key=value` flags and print (or save) the finished prompt, ready to paste into any AI tool
- **`lint`** — catch missing variables before you send, and flag extra ones you passed by mistake; CI-friendly exit codes
- **A starter library of professional templates**, written and refined for real work:
  - `code-review` — prioritised PR review that must cite failure scenarios, not nitpicks
  - `debug-error` — root-cause analysis with ranked alternatives and falsifiable checks
  - `screenplay-scene` — short-drama scene writing with hooks and cliffhangers
  - `translate-ja-vi` — Japanese → Vietnamese translation with official-term and number-format rules
  - `commit-message` — Conventional Commits with a why-focused body
  - `explain-code` — plain-language code explanations with analogies
- **Zero dependencies**, Node ≥ 18. Templates are just `.md`/`.txt` files — bring your own folder with `--dir`.

## Quick start

```sh
# see what you have
npx prompt-forge list

# produce a finished prompt
npx prompt-forge render code-review \
  --var language=TypeScript \
  --var context="payments service, PCI scope" \
  --var diff="$(git diff main...HEAD)"

# check a template before wiring it into a script
npx prompt-forge lint --all --dir ./my-prompts
```

Your own templates live in `./templates` (used automatically when it exists) or any folder passed with `--dir`. The file name is the template name; write `{{like_this}}` wherever a value should be filled in.

## Why a CLI for prompts?

Prompt libraries on the web are copy-paste graveyards: no variables, no versioning, no way to know a prompt still works after you edited it. Keeping prompts as lintable, renderable files means they survive model upgrades, get shared with a team as a repo, and compose with the rest of your tooling (`git diff` → render → paste).

## License

MIT © Nguyen Duy Duc
