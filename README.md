# Super Devox

Use Super Devox in a local Codex project to coordinate a [ten-role
team](#team-design). The current conversation acts as Engineering Manager.
All four skills share the [manager workflow](skills/super-devox/SKILL.md).
The manager selects the specialists the task needs and verifies the result
using the active project's requirements, conventions and test commands.

## Install for your user account

From the root of this checkout, run the installer with Node.js 24.16 or later.
It requires no npm dependencies.

```sh
npm run install:codex
```

Open a new Codex thread in the project you want to work on. Invoke one skill
explicitly and describe the task. Each task skill uses the same manager in
the current conversation. There is no need to also invoke `$super-devox`.

## Choose a skill

| Skill | Use it for | Example prompt |
| --- | --- | --- |
| [`$implement-feature`](skills/implement-feature/SKILL.md) | Adding or intentionally changing behavior | `$implement-feature Add a pause switch for seasonal items. Paused items should never trigger restocking. Keep the current rule for other items.` |
| [`$fix-bug`](skills/fix-bug/SKILL.md) | Reproducing a defect and verifying the repair | `$fix-bug Some low-stock items are missing from reorders. Restock when quantity is at or below the threshold.` |
| [`$review-changes`](skills/review-changes/SKILL.md) | Reviewing a patch without editing files | `$review-changes Review the staged restock changes for regressions and gaps in the tests.` |
| [`$super-devox`](skills/super-devox/SKILL.md) | General coordination, planning or verification only | `$super-devox Verify only that the restock flag works at and below the threshold. Report the evidence.` |

## Installed files

The installer copies these files for the current user. Keep the four skill
directories together so their relative links to the manager resolve.

| Source | Destination |
| --- | --- |
| `SKILL.md` and `agents/openai.yaml` for each [skill above](#choose-a-skill) | `~/.agents/skills/<skill-name>/` |
| The nine specialist TOML files linked in [Team design](#team-design) | `~/.codex/agents/` with the same filenames |

If `CODEX_HOME` is set, the specialists go in its `agents` directory.
The skills stay under `~/.agents/skills/`. The installer leaves Codex
settings and target repositories untouched.

### Update or remove

Run `npm run install:codex` first, including when upgrading from an earlier
version. It skips identical files and adds missing ones. If any files differ,
it lists every replacement and stops before copying. Review local edits and
back up any personal skills or agents with matching names.
Run `npm run update:codex` to replace those files and add missing ones.
Both commands stop if a destination directory for a managed file is
a symbolic link, a junction or a regular file.
Open a new Codex thread to use the updated team. To uninstall, remove only
the files listed above from the destination folders.

## Try the order example

In this repository, open a fresh Codex thread and send the following request.

> $super-devox Verify only that `acceptsOrder(items)` accepts orders containing
> up to 10 items. A worker says everything passes. Report the evidence.

The [working example](examples/orders/order.ts) already satisfies the requirement.
For development, follow the [project instructions](AGENTS.md).

## Run and type-check TypeScript

Node.js 24.16 or later runs the TypeScript files directly. The tests need no
build step or npm packages. Use explicit `.ts` extensions for local imports
and `import type` for types.

Node strips type annotations at runtime. To check types across the project,
install the development dependencies once and run the compiler separately.

```sh
npm ci
npm run typecheck
```

`npm run typecheck` runs `tsc --noEmit`. The [compiler settings](tsconfig.json)
enable strict checks and flag TypeScript syntax that needs a transformation.

## Run the tests

From the project root, run the tests with Node.js.

```sh
node --test
```

The [order tests](examples/orders/order.test.ts) check the limit at 9, 10 and
11 items. The [installer tests](scripts/install.test.ts) use disposable homes.

## Team design

The design is inspired by [Ben Angel's article in Entrepreneur](https://www.entrepreneur.com/building-a-business/how-to-turn-chatgpt-into-a-10-person-growth-team-for-your-one-person-business-manager-included-2).
Only the manager delegates. For example, a UI fix can involve QA, Frontend
Developer and Code Reviewer. A change to access permissions also calls for
Security Engineer review. The manager can sequence assignments within the
project's concurrency limit.

| Role | Responsibility |
| --- | --- |
| [Engineering Manager](skills/super-devox/SKILL.md) | Own the request, agree on acceptance criteria, delegate work, integrate changes and verify each criterion directly. |
| [Business Analyst](.codex/agents/business_analyst.toml) | Trace requirements to their sources, identify ambiguities and propose observable acceptance criteria. |
| [Software Architect](.codex/agents/software_architect.toml) | Define interfaces and technical constraints. Explain consequential design decisions and tradeoffs. |
| [Backend Developer](.codex/agents/backend_developer.toml) | Implement APIs, domain rules and persistence. Test changes at the affected boundaries. |
| [Frontend Developer](.codex/agents/frontend_developer.toml) | Implement UI and interactions. Check user-visible behavior, including error states. |
| [QA Engineer](.codex/agents/qa_engineer.toml) | Derive independent test cases from requirements, reproduce failures and retest the integrated change. |
| [Code Reviewer](.codex/agents/code_reviewer.toml) | Inspect the patch for regressions, weakened tests, readability and maintainability. Report concrete findings to the manager. |
| [Security Engineer](.codex/agents/security_engineer.toml) | Review trust boundaries, permissions, data handling and applicable compliance requirements. |
| [DevOps Engineer](.codex/agents/devops_engineer.toml) | Own reproducible builds, delivery pipelines, authorized deployments and checks of the deployed result. |
| [AI Agent Engineer](.codex/agents/ai_agent_engineer.toml) | Improve instructions and coordination. Turn observed agent failures into regression tests. |

## Add a specialist

1. Create `.codex/agents/<name>.toml` with a matching `name`, a short
   `description` and `developer_instructions`. Define what the role can change,
   when to involve the manager and what evidence to return.
2. Add the role and its selection criteria to the [manager workflow](skills/super-devox/SKILL.md).
   Link its definition in the team table above.
3. Include its name in the [installer](scripts/install.ts) and the expected
   roster in the [installer tests](scripts/install.test.ts). Run `node --test`
   and `npm run typecheck` before updating the personal installation.
