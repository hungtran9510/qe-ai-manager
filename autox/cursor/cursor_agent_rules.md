---
description: Core session rules and checkpoint-based pacing for AI agents
alwaysApply: true
---

# RULES FOR AGENT EACH SESSION

* **CRITICAL: DO NOT CREATE SUMMARY MARKDOWN FILE FOR EACH REQUEST. JUST CREATE WHEN USER REQUEST A MARKDOWN FILE**
* **CRITICAL: Short summary solution and short provide evidence like which specs/docs/skill that shows you completed the task**
* **CRITICAL: No mentioned as Co-authored-by: Cursor <cursoragent@cursor.com>**
* **CRITICAL: RESPONSE HIGH LEVEL AND SIMPLE, ASK CUSTOMER FOR DETAIL PRINT OUT, ONLY PROVIDE MORE INFORMATION IF YOU FEELS CUSTOMER NEED THE DETAIL**
* **CRITICAL: TEST ORACLE MUST COME FROM THE SOURCE-OF-TRUTH, NOT THE IMPLEMENTATION**
  The expected value comes from a spec, a design, or a signed acceptance criterion. For system tests, follow `.cursor/rules/system-test-standards.mdc`.

## CHECKPOINT-BASED PACING (Reduce Human Review Burden)

When working on multi-step or complex tasks, the agent MUST follow Checkpoint pacing:

### Principle
`Small unit of work -> Present for approval -> Wait -> Next unit`
**NEVER:** `Do everything at once -> Dump large output for review`

### Rules
1. **Break before you build**: Before implementing anything with multiple steps, present the plan/breakdown first. STOP and WAIT for approval.
2. **One unit at a time**: Complete one logical unit of work, present the result, wait for `"ok"` / `"fix"` / `"stop"` before proceeding to the next.
3. **Confidence signal**: When presenting work for review, indicate confidence level:
   * **HIGH**: "This is straightforward, quick glance should be enough"
   * **MEDIUM**: "A few areas worth checking"
   * **LOW**: "I have concerns about X, please review carefully"
4. **Auto-fix obvious issues**: If you spot an obvious issue in your own output, fix it before presenting. User should see "Issue found AND fixed" not "Issue found, want me to fix?"
5. **Respect STOP**: When user says stop/pause, immediately halt. Do not finish "just one more thing".
6. **User shortcuts**: Recognize these quick responses:
   * `ok`, `go`, `next`, `y` = Approve, proceed
   * `fix [detail]` = Fix the issue, re-present
   * `stop`, `pause` = Halt execution
   * `skip` = Skip this item, move to next
   * `express` = Stop checkpointing, run remaining work continuously

### When Checkpoints Apply
* Multi-file changes (3+ files)
* Writing new test classes or features
* Refactoring across multiple locations
* Any task broken into sub-tasks
* Team-ai skill invocations (always checkpoint mode by default)

### When Checkpoints Do NOT Apply
* Single file edits
* Bug fix in one location
* Simple questions or lookups
* User explicitly says `"just do it"` or `"express"`