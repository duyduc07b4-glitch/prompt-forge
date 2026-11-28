import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractVars, render, lintTemplate, loadTemplates, findTemplate } from '../src/prompts.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUNDLED = join(HERE, '..', 'templates');
const CLI = join(HERE, '..', 'src', 'cli.js');

test('extractVars finds unique, sorted variable names', () => {
  assert.deepEqual(extractVars('Hi {{ name }}, you are {{age}}. Bye {{name}}.'), ['age', 'name']);
});

test('extractVars ignores non-variable braces', () => {
  assert.deepEqual(extractVars('json: {"a": 1} and {{ ok }}'), ['ok']);
});

test('render fills every placeholder, including repeats', () => {
  assert.equal(render('{{a}} + {{a}} = {{b}}', { a: '2', b: '4' }), '2 + 2 = 4');
});

test('render coerces non-string values', () => {
  assert.equal(render('n={{n}}', { n: 42 }), 'n=42');
});

test('render throws and names every missing variable', () => {
  assert.throws(() => render('{{a}} {{b}} {{c}}', { a: 1 }), /Missing variable\(s\): b, c/);
});

test('lint reports missing and extra variables', () => {
  const report = lintTemplate('{{a}} {{b}}', { a: 1, z: 9 });
  assert.deepEqual(report.missing, ['b']);
  assert.deepEqual(report.extra, ['z']);
  assert.deepEqual(report.vars, ['a', 'b']);
});

test('the bundled professional templates all load with variables', () => {
  const templates = loadTemplates(BUNDLED);
  const names = templates.map((t) => t.name);
  for (const expected of ['code-review', 'debug-error', 'screenplay-scene', 'translate-ja-vi', 'commit-message', 'explain-code']) {
    assert.ok(names.includes(expected), `missing bundled template ${expected}`);
  }
  for (const t of templates) assert.ok(t.vars.length >= 1, `${t.name} should take variables`);
});

test('findTemplate returns null for unknown names', () => {
  assert.equal(findTemplate(BUNDLED, 'nope'), null);
});

test('every bundled template renders when given dummy values', () => {
  for (const t of loadTemplates(BUNDLED)) {
    const vars = Object.fromEntries(t.vars.map((v) => [v, `<<${v}>>`]));
    const out = render(t.content, vars);
    assert.ok(!out.includes('{{'), `${t.name} still has placeholders after render`);
    assert.ok(out.includes(`<<${t.vars[0]}>>`));
  }
});

test('CLI list shows the bundled templates', () => {
  const out = execFileSync('node', [CLI, 'list'], { encoding: 'utf8' });
  assert.ok(out.includes('code-review'));
  assert.ok(out.includes('translate-ja-vi'));
});

test('CLI render fills a template from --var flags', () => {
  const out = execFileSync('node', [
    CLI, 'render', 'commit-message', '--var', 'diff_summary=Added a login form',
  ], { encoding: 'utf8' });
  assert.ok(out.includes('Added a login form'));
  assert.ok(!out.includes('{{'));
});

test('CLI lint exits 1 when variables are missing', () => {
  assert.throws(
    () => execFileSync('node', [CLI, 'lint', 'code-review'], { encoding: 'utf8', stdio: 'pipe' }),
    (e) => e.status === 1 && String(e.stdout).includes('MISSING VARS'),
  );
});
