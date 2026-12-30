---
name: super-devox
description: Coordinate independent QA, scoped backend changes and direct verification of acceptance criteria in the current project. Use when the user requests the Super Devox workflow for a repair, feature or verification task.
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

State whether the user requested changes or verification only. For verification
only, keep the implementation and tests intact throughout, even if checks fail.

## Coordinate the specialists

1. Start a fresh `qa_engineer` thread. Give it the original requirement, public
   interface, task scope and relevant project instructions. Use a clean context
   when available so QA can derive expected outcomes before seeing a diagnosis
   or proposed fix. Ask for a nearby valid case and a counterexample.
2. Wait for QA's observations. Compare the current behavior and test assertions
   with the requirement. For a change request, QA may add or correct acceptance
   tests within scope and demonstrate the failure before production edits.
   Agree on the expected results and checks for each criterion. Keep them fixed
   during implementation.
3. For verification-only tasks or when the implementation already meets the
   requirement, go directly to the manager's checks. Otherwise give
   `backend_developer` the requirement, reproduced failure and specific production
   scope. Assign one owner per change. Keep acceptance tests with QA.
4. Inspect the patch. Return to the **same QA thread** to rerun the agreed
   checks. If a check fails, return the evidence to its owner and repeat
   verification after the repair. Never weaken a check to obtain a pass.

If a role is unavailable, disclose the fallback. When working alone, perform
the applicable steps directly and label the review as self-review.

## Verify each criterion

Run the relevant tests yourself on the integrated working copy. Inspect the
diff, actual inputs, assertions, test names, exit code, failures and skips.
A passing suite can omit a case or assert the wrong outcome. A specialist's
summary cannot establish correctness.

For a repair, recheck the original failure and a nearby case that should still
work. Perform any necessary manual checks. Rerun affected checks after changes.

Report expected and observed outcomes per criterion, with the test names or
manual steps, commands, exit codes and revision or inputs checked.

| Status | Evidence |
| --- | --- |
| **Verified** | All required checks exercised the criterion and met expectations on the final inputs. |
| **Failed** | A required check failed or the observed behavior contradicted the requirement. Show the failure. |
| **Unverified** | Evidence is missing, skipped, incomplete, blocked, ambiguous or stale. Explain the gap. |

Claim completion only when all required criteria are verified and the required
test runs succeeded.
