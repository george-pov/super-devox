# Super Devox

Use `$super-devox` in a local Codex project to coordinate a [ten-role
team](#team-design). The current conversation acts as Engineering Manager.
[The skill](skills/super-devox/SKILL.md) selects the specialists the task
needs and keeps final verification with the manager. The active project
provides its requirements, coding conventions and test commands.

## Install for your user account

From the root of this checkout, run the installer with Node.js 24.16 or later.
It requires no npm dependencies.

```sh
npm run install:codex
```

Open a new Codex thread in the project you want to work on. Invoke the skill
explicitly and describe the task. For example, in an inventory project you
could ask for a repair.

> $super-devox Fix the restock flag. An item needs restocking when its
> quantity is at or below the configured threshold.

For a read-only assessment, request verification only.

> $super-devox Verify only that the restock flag works at and below the
> threshold. Report the evidence.

For an independent code review, specify the changes to inspect.

> $super-devox Review the current diff against the restock rule. Report
> regressions and gaps in the tests. Leave files unchanged.

The installer copies these files for the current user.

| Source | Destination |
| --- | --- |
| [Manager workflow](skills/super-devox/SKILL.md) and [invocation policy](skills/super-devox/agents/openai.yaml) | `~/.agents/skills/super-devox/` |
| The nine specialist TOML files linked in [Team design](#team-design) | `~/.codex/agents/` with the same filenames |

If `CODEX_HOME` is set, the specialists go in its `agents` directory.
They are available across local projects. The skill requires explicit
invocation. The installer leaves Codex settings and target repositories
untouched.

### Update or remove

Run `npm run install:codex` first, including when upgrading from the
two-specialist version. It skips identical files. If any files differ, it
lists every replacement and stops before copying. Review local edits and
back up any personal agents with the same names as the new specialists.
Run `npm run update:codex` to replace those files and add missing ones.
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
