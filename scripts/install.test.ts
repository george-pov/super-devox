import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempDisposableSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const root = join(import.meta.dirname, '..');
const skill = '.agents/skills/super-devox';
const specialists = [
  'ai_agent_engineer',
  'backend_developer',
  'business_analyst',
  'code_reviewer',
  'devops_engineer',
  'frontend_developer',
  'qa_engineer',
  'security_engineer',
  'software_architect',
];

test('installs the manager skill and nine specialists from any working directory', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const first = install(home.path);
  assert.equal(first.status, 0, first.stderr);
  assert.deepEqual(readdirSync(join(home.path, 'codex-home/agents')).sort(),
    specialists.map(name => `${name}.toml`));
  assertTeamInstalled(home.path);

  const repeat = install(home.path);
  assert.equal(repeat.status, 0, repeat.stderr);
});

test('upgrades a two-specialist installation while preserving personal settings and agents', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const { codex, agents } = createTwoSpecialistInstallation(home.path);
  writeFileSync(join(agents, 'personal.toml'), 'personal role');
  writeFileSync(join(codex, 'config.toml'), '# personal settings');

  const update = install(home.path, '--update');
  assert.equal(update.status, 0, update.stderr);
  assertTeamInstalled(home.path);
  assert.equal(readFileSync(join(agents, 'personal.toml'), 'utf8'), 'personal role');
  assert.equal(readFileSync(join(codex, 'config.toml'), 'utf8'), '# personal settings');
});

test('a conflicting code reviewer blocks all copies until the user requests an update', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const codex = join(home.path, 'codex-home');
  const role = join(codex, 'agents/code_reviewer.toml');
  mkdirSync(join(codex, 'agents'), { recursive: true });
  writeFileSync(role, 'personal role');

  const conflict = install(home.path);
  assert.equal(conflict.status, 1);
  assert.ok(conflict.stderr.includes(role));
  assert.equal(readFileSync(role, 'utf8'), 'personal role');
  assert.equal(existsSync(join(home.path, skill)), false);
  assert.deepEqual(readdirSync(join(codex, 'agents')), ['code_reviewer.toml']);

  const update = install(home.path, '--update');
  assert.equal(update.status, 0, update.stderr);
  assertTeamInstalled(home.path);
});

test('reports both an outdated workflow and a conflicting personal code reviewer before copying', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const { agents, workflow } = createTwoSpecialistInstallation(home.path);
  const reviewer = join(agents, 'code_reviewer.toml');
  writeFileSync(reviewer, 'personal role');

  const conflict = install(home.path);
  assert.equal(conflict.status, 1);
  assert.equal(readFileSync(workflow, 'utf8'), 'previous workflow');
  assert.equal(readFileSync(reviewer, 'utf8'), 'personal role');
  assert.deepEqual(readdirSync(join(home.path, skill)), ['SKILL.md']);
  assert.deepEqual(readdirSync(agents).sort(), [
    'backend_developer.toml', 'code_reviewer.toml', 'qa_engineer.toml',
  ]);
  assert.ok(conflict.stderr.includes(workflow), conflict.stderr);
  assert.ok(conflict.stderr.includes(reviewer), conflict.stderr);
});

function createTwoSpecialistInstallation(home: string) {
  const codex = join(home, 'codex-home');
  const agents = join(codex, 'agents');
  const workflow = join(home, skill, 'SKILL.md');
  mkdirSync(agents, { recursive: true });
  mkdirSync(join(home, skill), { recursive: true });
  writeFileSync(workflow, 'previous workflow');
  for (const role of ['qa_engineer.toml', 'backend_developer.toml']) {
    writeFileSync(join(agents, role), readFileSync(join(root, '.codex/agents', role)));
  }
  return { codex, agents, workflow };
}

function assertTeamInstalled(home: string) {
  for (const file of ['SKILL.md', 'agents/openai.yaml']) {
    const source = join(root, 'skills/super-devox', file);
    assert.deepEqual(readFileSync(join(home, skill, file)), readFileSync(source));
  }
  const workflow = readFileSync(join(home, skill, 'SKILL.md'), 'utf8');
  for (const name of specialists) {
    const file = `${name}.toml`;
    const role = readFileSync(join(home, 'codex-home/agents', file), 'utf8');
    assert.equal(role, readFileSync(join(root, '.codex/agents', file), 'utf8'));
    assert.match(role, new RegExp(`^name\\s*=\\s*["']${name}["']`, 'm'));
    assert.match(workflow, new RegExp(`\\b${name}\\b`));
  }
}

function install(home: string, ...args: string[]) {
  return spawnSync(process.execPath, [join(import.meta.dirname, 'install.ts'), ...args], {
    cwd: home,
    env: { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: join(home, 'codex-home') },
    encoding: 'utf8',
  });
}
