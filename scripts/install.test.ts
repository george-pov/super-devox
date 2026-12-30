import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync, mkdirSync, mkdtempDisposableSync, readdirSync, readFileSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const root = join(import.meta.dirname, '..');
const skills = '.agents/skills';
const manager = join(skills, 'super-devox');
const taskSkills = ['implement-feature', 'fix-bug', 'review-changes'];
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

test('installs four explicit-only skills and nine specialists from any working directory', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const first = install(home.path);
  assert.equal(first.status, 0, first.stderr);
  assert.deepEqual(readdirSync(join(home.path, 'codex-home/agents')).sort(),
    specialists.map(name => `${name}.toml`));
  assertTeamInstalled(home.path);

  const repeat = install(home.path);
  assert.equal(repeat.status, 0, repeat.stderr);
});

test('adds task skills and specialists on upgrade while preserving personal settings and agents', () => {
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

test('a partial personal skill blocks all copies until an update, which preserves unrelated files', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const review = join(home.path, skills, 'review-changes');
  const workflow = join(review, 'SKILL.md');
  const notes = join(review, 'notes.md');
  mkdirSync(review, { recursive: true });
  writeFileSync(workflow, 'personal review');
  writeFileSync(notes, 'personal notes');

  const conflict = install(home.path);
  assert.equal(conflict.status, 1);
  assert.ok(conflict.stderr.includes(workflow), conflict.stderr);
  assert.equal(readFileSync(workflow, 'utf8'), 'personal review');
  assert.deepEqual(readdirSync(join(home.path, skills)), ['review-changes']);
  assert.equal(existsSync(join(review, 'agents')), false);
  assert.equal(existsSync(join(home.path, 'codex-home/agents')), false);

  const update = install(home.path, '--update');
  assert.equal(update.status, 0, update.stderr);
  assertTeamInstalled(home.path);
  assert.equal(readFileSync(notes, 'utf8'), 'personal notes');
});

test('a file in place of a skill directory blocks installation before any copies', () => {
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const directory = join(home.path, skills);
  const review = join(directory, 'review-changes');
  mkdirSync(directory, { recursive: true });
  writeFileSync(review, 'personal file');

  const conflict = install(home.path);
  assert.equal(conflict.status, 1);
  assert.equal(readFileSync(review, 'utf8'), 'personal file');
  assert.deepEqual(readdirSync(directory), ['review-changes']);
  assert.equal(existsSync(join(home.path, 'codex-home/agents')), false);
});

test('an update refuses to write through a redirected skill directory', () => {
  using target = mkdtempDisposableSync(join(tmpdir(), 'devox-target-'));
  using home = mkdtempDisposableSync(join(tmpdir(), 'devox-home-'));
  const review = join(home.path, skills, 'review-changes');
  const policy = join(target.path, 'openai.yaml');
  mkdirSync(review, { recursive: true });
  writeFileSync(policy, 'personal policy');
  symlinkSync(target.path, join(review, 'agents'), 'junction');

  const update = install(home.path, '--update');
  assert.equal(readFileSync(policy, 'utf8'), 'personal policy');
  assert.equal(update.status, 1);
  assert.deepEqual(readdirSync(join(home.path, skills)), ['review-changes']);
  assert.deepEqual(readdirSync(review), ['agents']);
  assert.equal(existsSync(join(home.path, 'codex-home/agents')), false);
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
  assert.equal(existsSync(join(home.path, skills)), false);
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
  assert.deepEqual(readdirSync(join(home.path, skills)), ['super-devox']);
  assert.deepEqual(readdirSync(join(home.path, manager)), ['SKILL.md']);
  assert.deepEqual(readdirSync(agents).sort(), [
    'backend_developer.toml', 'code_reviewer.toml', 'qa_engineer.toml',
  ]);
  assert.ok(conflict.stderr.includes(workflow), conflict.stderr);
  assert.ok(conflict.stderr.includes(reviewer), conflict.stderr);
});

function createTwoSpecialistInstallation(home: string) {
  const codex = join(home, 'codex-home');
  const agents = join(codex, 'agents');
  const workflow = join(home, manager, 'SKILL.md');
  mkdirSync(agents, { recursive: true });
  mkdirSync(join(home, manager), { recursive: true });
  writeFileSync(workflow, 'previous workflow');
  for (const role of ['qa_engineer.toml', 'backend_developer.toml']) {
    writeFileSync(join(agents, role), readFileSync(join(root, '.codex/agents', role)));
  }
  return { codex, agents, workflow };
}

function assertTeamInstalled(home: string) {
  const workflow = assertSkillInstalled(home, 'super-devox');
  for (const name of taskSkills) {
    const task = assertSkillInstalled(home, name);
    assert.ok(task.includes('](../super-devox/SKILL.md)'), `${name} must link to the installed manager`);
  }
  for (const name of specialists) {
    const file = `${name}.toml`;
    const role = readFileSync(join(home, 'codex-home/agents', file), 'utf8');
    assert.equal(role, readFileSync(join(root, '.codex/agents', file), 'utf8'));
    assert.match(role, new RegExp(`^name\\s*=\\s*["']${name}["']`, 'm'));
    assert.match(workflow, new RegExp(`\\b${name}\\b`));
  }
}

function assertSkillInstalled(home: string, name: string) {
  const installed = join(home, skills, name);
  const source = join(root, 'skills', name);
  const workflow = readFileSync(join(installed, 'SKILL.md'), 'utf8');
  assert.equal(workflow, readFileSync(join(source, 'SKILL.md'), 'utf8'));
  assert.match(workflow, new RegExp(`^name:\\s+["']?${name}["']?\\s*$`, 'm'));

  const policy = readFileSync(join(installed, 'agents/openai.yaml'), 'utf8');
  assert.equal(policy, readFileSync(join(source, 'agents/openai.yaml'), 'utf8'));
  assert.match(policy, /^policy:\s*\n[ \t]+allow_implicit_invocation:\s+false\s*$/m);
  return workflow;
}

function install(home: string, ...args: string[]) {
  return spawnSync(process.execPath, [join(import.meta.dirname, 'install.ts'), ...args], {
    cwd: home,
    env: { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: join(home, 'codex-home') },
    encoding: 'utf8',
  });
}
