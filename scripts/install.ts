import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';

const root = join(import.meta.dirname, '..');
const codexHome = process.env.CODEX_HOME || join(homedir(), '.codex');
const skillHome = join(homedir(), '.agents', 'skills');

// Only the listed skills and specialists belong in a personal installation.
const skills = ['super-devox', 'implement-feature', 'fix-bug', 'review-changes'];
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

const files = [
  ...skills.flatMap(skillFiles),
  ...specialists.map(name => [
    `.codex/agents/${name}.toml`,
    join(codexHome, 'agents', `${name}.toml`),
  ]),
];

try {
  const { values } = parseArgs({ options: { update: { type: 'boolean' } } });
  const changes = files
    .map(([source, destination]) => planCopy(source, destination))
    .filter(change => change !== undefined);

  // An outdated skill can otherwise hide a conflict with a personal agent.
  const replacements = changes.filter(change => change.replacesExisting);
  if (replacements.length && !values.update) {
    const paths = replacements.map(change => change.destination).join('\n');
    throw new Error(`Review these files before running npm run update:codex to replace them.\n${paths}`);
  }

  for (const change of changes) {
    mkdirSync(dirname(change.destination), { recursive: true });
    const flag = change.replacesExisting ? 'w' : 'wx';
    writeFileSync(change.destination, change.contents, { flag });
    console.log('Installed', change.destination);
  }
  console.log('Super Devox is installed. Choose a skill in a new Codex thread.');
  console.log(skills.map(name => `$${name}`).join('  '));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

function skillFiles(name: string) {
  return ['SKILL.md', 'agents/openai.yaml'].map(file => [
    `skills/${name}/${file}`,
    join(skillHome, name, file),
  ]);
}

function planCopy(source: string, destination: string) {
  // A junction here could redirect an update into someone else's project.
  const directory = dirname(destination);
  const parent = lstatSync(directory, { throwIfNoEntry: false });
  if (parent && !parent.isDirectory()) {
    throw new Error(`Expected a directory without a link or junction at ${directory}`);
  }

  const contents = readFileSync(join(root, source));
  const existing = lstatSync(destination, { throwIfNoEntry: false });
  if (!existing) return { destination, contents, replacesExisting: false };
  if (!existing.isFile()) throw new Error(`Expected a regular file at ${destination}`);
  if (contents.equals(readFileSync(destination))) return;
  return { destination, contents, replacesExisting: true };
}
