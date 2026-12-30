---
name: implement-feature
description: Deliver a new capability with Super Devox, from observable acceptance criteria through implementation and independent verification. Use for requested features or intentional changes to existing behavior.
---

# Implement a feature

Read the [Super Devox manager workflow](../super-devox/SKILL.md) relative to
this file. Apply it as Engineering Manager in the current conversation.

1. Describe the change at the public interface. Identify who uses it, the
   expected outcome, a boundary or rejection case and existing behavior to
   preserve. Resolve product decisions before building on them.
2. Have fresh QA derive acceptance cases from the request before sharing a
   design. Check which outcomes already work. For a missing capability,
   capture the gap at the closest observable boundary. Distinguish a missing
   feature from a broken test environment.
3. Choose the smallest end-to-end change that delivers the requested outcome.
   Agree on shared inputs, outputs and error behavior before splitting work
   across owners. Skip implementation for criteria already satisfied.
4. After independent review and QA retesting, exercise the integrated user
   flow yourself. Check the new outcome, the boundary and the behavior to
   preserve. Report evidence for each, including any integration gaps.
