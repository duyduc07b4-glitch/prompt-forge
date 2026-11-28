#!/usr/bin/env node
import { existsSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTemplates, findTemplate, render, lintTemplate } from './prompts.js';

const VERSION = '0.1.0';
const BUNDLED_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'templates');

const HELP = `prompt-forge ${VERSION} — keep your AI prompts as versioned templates, not chat-history archaeology.

Usage:
  prompt-forge list [--dir <templates-dir>]
      List templates and the variables each one needs.
  prompt-forge render <name> --var key=value [--var ...] [--dir <dir>] [-o out.txt]
      Fill a template's {{variables}} and print the finished prompt.
  prompt-forge lint <name> [--var key=value ...] [--dir <dir>]
  prompt-forge lint --all [--dir <dir>]
      Report missing variables (needed but not provided) and extra ones
      (provided but unused). Exit 1 when a checked template has missing vars.

Template lookup order: --dir, then ./templates when it exists, then the
templates bundled with this package (code review, debugging, screenplay
scenes, Japanese-Vietnamese translation, and more). Templates are plain
.md/.txt files; the file name is the template name.`;

function fail(msg) {
  console.error(`prompt-forge: ${msg}`);
  process.exit(2);
}

function parseArgs(argv) {
  const positional = [];
  const opts = { var: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--var') {
      const kv = argv[++i] || '';
      const eq = kv.indexOf('=');
      if (eq === -1) fail(`--var expects key=value, got "${kv}"`);
      opts.var[kv.slice(0, eq)] = kv.slice(eq + 1);
    } else if (a === '--dir') opts.dir = argv[++i];
    else if (a === '-o') opts.o = argv[++i];
    else if (a === '--all') opts.all = true;
    else positional.push(a);
  }
  return { positional, opts };
}

function templatesDir(opts) {
  if (opts.dir) return opts.dir;
  const local = join(process.cwd(), 'templates');
  return existsSync(local) ? local : BUNDLED_DIR;
}

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === '--help' || cmd === '-h') { console.log(HELP); return; }
  if (cmd === '--version') { console.log(VERSION); return; }
  const { positional, opts } = parseArgs(rest);
  const dir = templatesDir(opts);

  switch (cmd) {
    case 'list': {
      const templates = loadTemplates(dir);
      if (!templates.length) fail(`no templates found in ${dir}`);
      for (const t of templates) {
        console.log(`${t.name}${t.vars.length ? `  — vars: ${t.vars.join(', ')}` : '  — (no variables)'}`);
      }
      break;
    }
    case 'render': {
      const t = findTemplate(dir, positional[0]);
      if (!t) fail(`template not found: ${positional[0]} (dir: ${dir})`);
      let out;
      try { out = render(t.content, opts.var); }
      catch (e) { fail(e.message); }
      if (opts.o) { writeFileSync(opts.o, out); console.log(`wrote ${opts.o}`); }
      else process.stdout.write(out.endsWith('\n') ? out : out + '\n');
      break;
    }
    case 'lint': {
      const names = opts.all ? loadTemplates(dir).map((t) => t.name) : [positional[0]];
      let bad = 0;
      for (const name of names) {
        const t = findTemplate(dir, name);
        if (!t) fail(`template not found: ${name} (dir: ${dir})`);
        const report = lintTemplate(t.content, opts.var);
        const status = report.missing.length ? 'MISSING VARS' : 'ok';
        if (report.missing.length) bad++;
        console.log(`${t.name}: ${status}`);
        console.log(`  needs: ${report.vars.join(', ') || '(none)'}`);
        if (report.missing.length) console.log(`  missing: ${report.missing.join(', ')}`);
        if (report.extra.length) console.log(`  extra (unused): ${report.extra.join(', ')}`);
      }
      if (bad) process.exit(1);
      break;
    }
    default:
      fail(`unknown command: ${cmd} (try --help)`);
  }
}

main();
