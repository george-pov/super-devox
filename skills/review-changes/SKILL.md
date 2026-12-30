---
name: review-changes
description: Independently review a patch with Super Devox for defects, regressions, weakened tests and maintainability risks. Use for a read-only assessment of changes.
---

# Review changes

Read the [Super Devox manager workflow](../super-devox/SKILL.md) relative to
this file. Follow its review-only path in the current conversation. Keep all
assignments read-only. Leave files, staging and external systems unchanged.

1. Establish the requirement and the exact diff, revision range or supplied
   patch. For current changes, include staged, unstaged and relevant new files.
   Respect narrower scopes. If the target is missing, identify the gap.
2. Give a separate `code_reviewer` the scope, original requirement and project
   conventions. Include `security_engineer` for permission, trust boundary
   or sensitive data changes. Use QA for disputed behavioral expectations.
3. Check findings independently. Trace a success and a failure from the entry
   point. Compare test names, inputs and assertions to the contract. Run
   checks that leave the project unchanged. Confirm which revision they
   exercise. If the working copy differs from the requested patch, report
   its results separately and flag gaps in verification of the patch.
4. Lead with confirmed findings ordered by impact. Give the location, trigger,
   expected and actual behavior and how to verify a correction. Separate
   suggestions from defects. If there are no findings, state what was reviewed
   and what remains unverified. Stop after reporting.
