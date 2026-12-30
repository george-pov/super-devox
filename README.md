# Super Devox

Use `$super-devox` in a local Codex project to coordinate independent QA,
backend changes and verification. The current conversation acts as Engineering
Manager. [The skill](skills/super-devox/SKILL.md) defines the workflow.
The active project provides its own requirements, coding conventions and test commands.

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

The installer copies these files for the current user.

| Source | Destination |
| --- | --- |
| [Manager workflow](skills/super-devox/SKILL.md) and [invocation policy](skills/super-devox/agents/openai.yaml) | `~/.agents/skills/super-devox/` |
| [QA Engineer](.codex/agents/qa_engineer.toml) | `~/.codex/agents/qa_engineer.toml` |
| [Backend Developer](.codex/agents/backend_developer.toml) | `~/.codex/agents/backend_developer.toml` |

If `CODEX_HOME` is set, the specialists go in its `agents` directory. Both
roles are available across local projects. The skill requires explicit
invocation. The installer leaves personal settings and target repositories
untouched.

### Update or remove

The installer skips identical files and stops before copying if a destination
file differs. After reviewing any local edits, run
`npm run update:codex` to replace the four installed files with the
versions from this checkout. To uninstall, remove only the files listed above
from the destination folders.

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
The MVP implements the manager, QA engineer and backend developer. The
remaining specialist roles describe possible future work.

| Role | Responsibility |
| --- | --- |
| Engineering Manager | Own the request, agree on acceptance criteria, delegate work, integrate changes and verify each criterion directly. |
| Business Analyst | Trace requirements to their sources, identify ambiguities and write observable acceptance criteria. |
| Software Architect | Define interfaces and technical constraints. Explain consequential design decisions and tradeoffs. |
| Backend Developer | Implement APIs, domain rules and persistence. Test changes at the affected boundaries. |
| Frontend Developer | Implement UI and interactions. Check user-visible behavior, including error states. |
| QA Engineer | Derive independent test cases from requirements and run automated and integration tests. |
| Code Reviewer | Inspect the change for defects, readability and maintainability. Identify concrete failure cases. |
| Security Engineer | Review trust boundaries, permissions, data handling and applicable compliance requirements. |
| DevOps Engineer | Own reproducible builds, delivery pipelines, deployments and checks of the deployed result. |
| AI Agent Engineer | Improve instructions and coordination. Turn observed agent failures into regression tests. |
