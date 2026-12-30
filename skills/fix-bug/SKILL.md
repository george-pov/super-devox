---
name: fix-bug
description: Reproduce and repair a defect with Super Devox. Use when observed behavior conflicts with a requirement and the repair needs a regression check.
---

# Fix a bug

Read the [Super Devox manager workflow](../super-devox/SKILL.md) relative to
this file. Apply it as Engineering Manager in the current conversation.

1. Separate the reported symptom from the proposed cause. Give fresh QA the
   original requirement, public interface and reproduction inputs. Keep the
   diagnosis out of the initial assignment. Establish the expected result
   and a nearby case that should keep working.
2. Reproduce the failure on the current revision. Compare actual inputs and
   assertions with the requirement, even when the suite passes. Have QA
   capture the regression before production edits.
3. If only a test is wrong, have QA correct it and skip production edits.
   For a confirmed product defect, trace the cause and assign the smallest
   repair to its owner. If neither defect is reproducible, report what was
   tried and the missing evidence. Stop before making speculative changes.
4. Have the same QA thread rerun the unchanged regression check. After
   independent review, repeat the original reproduction and nearby case
   yourself. Report the cause and the observed before-and-after results.
