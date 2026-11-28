// Prompt template engine for prompt-forge: {{variable}} placeholders,
// rendering, and linting (missing / unused variables). Zero dependencies.

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

const VAR_RE = /\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g;

export function extractVars(template) {
  const found = new Set();
  for (const m of String(template).matchAll(VAR_RE)) found.add(m[1]);
  return [...found].sort();
}

export function render(template, vars = {}) {
  const missing = extractVars(template).filter((v) => !(v in vars));
  if (missing.length) {
    throw new Error(`Missing variable(s): ${missing.join(', ')}`);
  }
  return String(template).replace(VAR_RE, (_, name) => String(vars[name]));
}

// Compare what a template needs with what you plan to pass in.
export function lintTemplate(template, vars = {}) {
  const needed = extractVars(template);
  const provided = Object.keys(vars);
  return {
    vars: needed,
    missing: needed.filter((v) => !provided.includes(v)),
    extra: provided.filter((v) => !needed.includes(v)),
  };
}

export function loadTemplates(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /\.(md|txt)$/i.test(f))
    .sort()
    .map((f) => {
      const content = readFileSync(join(dir, f), 'utf8');
      return {
        name: basename(f).replace(/\.(md|txt)$/i, ''),
        path: join(dir, f),
        content,
        vars: extractVars(content),
      };
    });
}

export function findTemplate(dir, name) {
  return loadTemplates(dir).find((t) => t.name === name) || null;
}
