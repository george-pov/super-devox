import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';

const root = join(import.meta.dirname, '..');
const codexHome = process.env.CODEX_HOME || join(homedir(), '.codex');
const skillHome = join(homedir(), '.agents', 'skills', 'super-devox');

const files = [
  ['skills/super-devox/SKILL.md', join(skillHome, 'SKILL.md')],
  ['skills/super-devox/agents/openai.yaml', join(skillHome, 'agents/openai.yaml')],
  ['.codex/agents/qa_engineer.toml', join(codexHome, 'agents/qa_engineer.toml')],
  ['.codex/agents/backend_developer.toml', join(codexHome, 'agents/backend_developer.toml')],
];

try {
  const { values } = parseArgs({ options: { update: { type: 'boolean' } } });
  // Check every destination before changing any part of an existing installation.
  const changes = files.map(([source, destination]) =>
    planCopy(source, destination, values.update ?? false));
  for (const change of changes) {
    if (!change) continue;
    mkdirSync(dirname(change.destination), { recursive: true });
    writeFileSync(change.destination, change.contents, { flag: change.flag });
    console.log('Installed', change.destination);
  }
  console.log('Super Devox is installed. Use $super-devox in a new Codex thread.');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

function planCopy(source: string, destination: string, update: boolean) {
  const contents = readFileSync(join(root, source));
  const existing = lstatSync(destination, { throwIfNoEntry: false });
  if (!existing) return { destination, contents, flag: 'wx' };
  if (!existing.isFile()) throw new Error(`Expected a regular file at ${destination}`);
  if (contents.equals(readFileSync(destination))) return;
  if (!update) {
    throw new Error(`Existing file differs: ${destination}\nReview it before running npm run update:codex.`);
  }
  return { destination, contents, flag: 'w' };
}
