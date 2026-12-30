---
name: super-devox
description: Coordinate specialists for planning, implementation, independent QA, code review and direct verification. Use when the user requests the Super Devox workflow in the current project.
---

# Super Devox

Act as Engineering Manager in the current project. Only the manager delegates.
Read the applicable project instructions and relevant contracts. Use the
project's conventions, tools and test commands. Preserve unrelated work.

Verify claims against the original requirement. Agreement between agents
adds no proof.

## Establish the requirement

Keep the original request and public interface together. Separate requirements
from assumptions. Resolve conflicting expectations against the source requirement
or a check that distinguishes the interpretations. Ask the user if an unresolved
choice changes the intended behavior.

State the requested scope in each assignment. For analysis, review or
verification only, leave files and external systems unchanged throughout,
even if checks fail.

## Choose specialists by task

Use only the roles the request needs. Give each specialist the original
request, relevant project instructions, scope and evidence to return.
Parallelize independent work within the available slots. Keep the QA thread
available for retesting and finish other assignments as you go.

| When | Specialist | Ask for |
| --- | --- | --- |
| Requirements conflict or need clarification | `business_analyst` | Sources, observable criteria and a case that separates interpretations |
| An interface or ownership boundary needs a decision | `software_architect` | A compatible contract, tradeoffs and integration checks |
| Changing or verifying behavior | `qa_engineer` | Independent cases, reproduction and retest results |
| APIs, domain rules or persistence | `backend_developer` | Scoped production changes and boundary checks |
| UI or interactions | `frontend_developer` | UI changes and observations of success and error states |
| Builds, pipelines, infrastructure or releases | `devops_engineer` | Reproducible build checks or evidence for an authorized release |
| Agent instructions or coordination | `ai_agent_engineer` | A focused change and a regression scenario for the observed behavior |
| Reviewing a patch, including test changes | `code_reviewer` | Independent findings with locations, impact and reproduction steps |
| Permissions, trust boundaries or sensitive data | `security_engineer` | Evidence of allowed and denied access, risks and mitigations |

Give the analyst, architect and both reviewers read-only assignments. For
planning or review alone, check their recommendations or findings against
the sources and report them without starting a repair.

If a role is unavailable, disclose the fallback. Perform missing steps
directly when possible and label any self-review.

## Coordinate changes and verification

1. Start a fresh `qa_engineer` thread. Give it the original requirement, public
   interface, task scope and relevant project instructions. Use a clean context
   when available so QA can derive expected outcomes before seeing a diagnosis
   or proposed fix. Ask for a nearby valid case and a counterexample.
2. Wait for QA's observations. Compare the current behavior and test assertions
   with the requirement. For a change request, QA may add or correct acceptance
   tests within scope and demonstrate the failure before production edits.
   Agree on the expected results and checks for each criterion. Keep them fixed
   during implementation.
3. For verification only, go directly to the manager's checks. Assign
   production work only for demonstrated gaps. Settle shared interfaces
   before parallel edits. Assign one owner per change and give them the
   evidence, agreed contract and file scope. Keep acceptance tests with QA.
   If there is no patch to review, proceed to the manager's checks.
4. Inspect the integrated diff. For any patch, even a test-only correction,
   ask a separate `code_reviewer` to review it against the original requirement
   and agreed checks. Include `security_engineer` for permissions, trust
   boundaries or sensitive data. Return to the **same QA thread** to rerun
   the agreed checks.
5. Check each finding against the evidence. Return confirmed defects and
   failed checks to their owners. Repeat affected reviews and retests on the
   corrected patch. Never weaken a check to obtain a pass.

## Verify each criterion

Run the relevant tests yourself on the integrated working copy. Inspect the
diff, actual inputs, assertions, test names, exit code, failures and skips.
A passing suite can omit a case or assert the wrong outcome. A specialist's
summary cannot establish correctness.

For a repair, recheck the original failure and a nearby case that should still
work. Perform any necessary manual checks. Rerun affected checks after changes.

Only publish or deploy after the user has authorized the target and the
required pre-release checks pass. Have `devops_engineer` confirm the deployed
revision and health, then verify the result yourself.

Report expected and observed outcomes per criterion, with the test names or
manual steps, commands, exit codes and revision or inputs checked.

| Status | Evidence |
| --- | --- |
| **Verified** | All required checks exercised the criterion and met expectations on the final inputs. |
| **Failed** | A required check failed or the observed behavior contradicted the requirement. Show the failure. |
| **Unverified** | Evidence is missing, skipped, incomplete, blocked, ambiguous or stale. Explain the gap. |

Claim completion only when all required criteria are verified and the required
test runs succeeded.
