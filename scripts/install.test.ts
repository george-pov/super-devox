import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const root = join(import.meta.dirname, '..');
const skill = '.agents/skills/super-devox';

test('installs the skill and both roles for one user from any working directory', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const first = install(home.path);
  assert.equal(first.status, 0, first.stderr);
  const repeat = install(home.path);
  assert.equal(repeat.status, 0, repeat.stderr);

  for (const file of ['SKILL.md', 'agents/openai.yaml']) {
    const source = join(root, 'skills/super-devox', file);
    assert.deepEqual(readFileSync(join(home.path, skill, file)), readFileSync(source));
  }
  for (const role of ['qa_engineer.toml', 'backend_developer.toml']) {
    const source = join(root, '.codex/agents', role);
    assert.deepEqual(readFileSync(join(home.path, 'codex-home/agents', role)), readFileSync(source));
  }
});

test('a conflicting role blocks installation until the user requests an update', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const codex = join(home.path, 'codex-home');
  const role = join(codex, 'agents/backend_developer.toml');
  mkdirSync(join(codex, 'agents'), { recursive: true });
  writeFileSync(role, 'personal role');
  writeFileSync(join(codex, 'config.toml'), '# personal settings');

  const conflict = install(home.path);
  assert.equal(conflict.status, 1);
  assert.ok(conflict.stderr.includes(role));
  assert.equal(readFileSync(role, 'utf8'), 'personal role');
  assert.equal(existsSync(join(home.path, skill)), false);
  assert.equal(existsSync(join(codex, 'agents/qa_engineer.toml')), false);

  const update = install(home.path, '--update');
  assert.equal(update.status, 0, update.stderr);
  assert.deepEqual(readFileSync(role), readFileSync(join(root, '.codex/agents/backend_developer.toml')));
  assert.equal(readFileSync(join(codex, 'config.toml'), 'utf8'), '# personal settings');
});

function install(home: string, ...args: string[]) {
  return spawnSync(process.execPath, [join(import.meta.dirname, 'install.ts'), ...args], {
    cwd: home,
    env: { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: join(home, 'codex-home') },
    encoding: 'utf8',
  });
}
