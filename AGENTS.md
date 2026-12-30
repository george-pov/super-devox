# Super Devox

This repository maintains the [Super Devox skill](skills/super-devox/SKILL.md)
and its [QA](.codex/agents/qa_engineer.toml) and
[backend](.codex/agents/backend_developer.toml) specialists. Keep the team
workflow in the skill and project-specific commands here. Changes to this
checkout reach the personal installation when the installer runs.

## Local checks

- For the order example, QA and the Engineering Manager each run
  `node --test examples/orders/order.test.ts` from the project root.
- Run `node --test` for the full suite and `npm run typecheck` for TypeScript.
- Test installer changes against a disposable home directory. Preserve existing
  Codex settings and personal files.

## Write code for the next reader

Apply these rules to production code, scripts and tests. A reader should be
able to follow the normal path from top to bottom and see what can stop it.

- **Flatten control flow.** Handle invalid input, missing evidence and failures
  close to where they arise. Use guard clauses to keep the normal path flat.
- **Group related ideas.** Keep each function at one level of detail. Let the
  caller describe the steps in business terms, then put the details below it.
  Extract a function when its name explains a decision or a coherent task.
- **Simplify state and branching.** Keep values local to the step that owns
  them. Derive decisions from the evidence already collected. Use a small
  table for repeated rules when it makes the choices easier to compare.
- **Name the intent.** Use the language of the requirement, such as
  `acceptsOrder` and `items`. Explain surprising constraints in comments.
  Keep obvious operations direct.

During review, trace one success and one failure from the entry point. Check
whether a reader can tell who owns each decision and what evidence supports
it. For a refactor, rerun the same tests and preserve observable behavior
unless a separate, demonstrated defect calls for a change.
