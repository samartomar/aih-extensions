import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const skill = fs.readFileSync(new URL('../skills/documentation-and-adrs/SKILL.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const code = 'src/rate-limiter.js';
const doc = 'docs/rate-limiter.md';
const example = [...skill.matchAll(/^```bash\n([\s\S]*?)^```$/gm)].find(([, block]) => block.includes(code) && block.includes(doc))?.[1];

function run(cwd, command, args, input) {
  const result = spawnSync(command, args, { cwd, input, encoding: 'utf8', windowsHide: true, timeout: 15000 });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  return result.stdout.trim();
}

const bash = process.platform === 'win32'
  ? path.resolve(run(undefined, 'git', ['--exec-path']), '../../../bin/bash.exe')
  : 'bash';

function docsDrift(cwd) {
  assert.ok(example, 'expected a runnable Git example in the published skill');
  return run(cwd, bash, ['--noprofile', '--norc', '-s'], example + '\n');
}

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aihx-cli-docs-drift-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const cwd = path.join(dir, 'repo');
  fs.mkdirSync(cwd);
  const git = (...args) => run(cwd, 'git', args);
  git('init', '-q');
  git('config', 'user.name', 'Fixture');
  git('config', 'user.email', 'fixture@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  git('commit', '--allow-empty', '-qm', 'root');
  const write = (file, text) => fs.writeFileSync(path.join(cwd, file), text);
  const commit = () => {
    git('add', '-A');
    git('commit', '-qm', 'fixture');
  };
  fs.mkdirSync(path.join(cwd, 'src'));
  fs.mkdirSync(path.join(cwd, 'docs'));
  write(code, 'initial code\n');
  write(doc, 'initial doc\n');
  commit();
  return { dir, cwd, git, write, commit };
}

test('published drift example uses available history above a shallow boundary', t => {
  const { dir, cwd, write, commit } = fixture(t);
  write(doc, 'updated doc\n');
  commit();
  write('README.md', 'unrelated change\n');
  commit();
  write(code, 'updated code\n');
  commit();

  const shallow = path.join(dir, 'shallow');
  run(dir, 'git', ['clone', '-q', '--depth=1', pathToFileURL(cwd).href, shallow]);
  assert.equal(docsDrift(shallow), "can't tell");
  run(shallow, 'git', ['fetch', '-q', '--deepen=2']);
  assert.equal(docsDrift(shallow), "can't tell");
  run(shallow, 'git', ['fetch', '-q', '--deepen=1']);
  assert.equal(run(shallow, 'git', ['rev-parse', '--is-shallow-repository']), 'true');
  assert.equal(docsDrift(shallow), 'potential drift: code changed after the doc');
});

test('published drift example requires clean tracked files and reports commit order', t => {
  const { cwd, git, write, commit } = fixture(t);
  assert.equal(docsDrift(cwd), 'current by commit order: changed together');
  write(code, 'updated code\n');
  commit();
  assert.equal(docsDrift(cwd), 'potential drift: code changed after the doc');
  write(doc, 'updated doc\n');
  commit();
  assert.equal(docsDrift(cwd), 'current by commit order: doc changed after the code');

  write(code, 'uncommitted code\n');
  assert.equal(docsDrift(cwd), "can't tell");
  git('add', code);
  write(code, 'updated code\n'); // The worktree matches HEAD, but the index differs.
  assert.equal(docsDrift(cwd), "can't tell");
  git('restore', '--staged', '--worktree', '--', code);

  git('rm', '-q', doc);
  commit();
  assert.equal(docsDrift(cwd), "can't tell");
  fs.mkdirSync(path.dirname(path.join(cwd, doc)), { recursive: true });
  write(doc, 'untracked doc\n');
  assert.equal(docsDrift(cwd), "can't tell");
});
