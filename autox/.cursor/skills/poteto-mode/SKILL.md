---
name: poteto-mode
description: Strict pstack engineering execution mode enforcing minimal diffs, root-cause reproduction, hard-evidence verification, and unslopped concise output. Use when tackling bugs, refactors, or high-rigor engineering tasks.
---

# Poteto Mode (`pstack` Strict Execution)

Activate this operating mode when precision and zero-fluff execution are required.

## Operating Loop
1. **Locate & Reproduce:** Search first; read only relevant slices. If fixing a bug, reproduce it with a command or failing test before touching implementation files.
2. **Design Minimal Scope:** Identify the exact seam. Prefer 1-file or minimal-diff edits over sweeping rewrites.
3. **Execute & Check Blast Radius:** Update implementation and affected tests/callers in parallel.
4. **Verify with Hard Evidence:** Run lint, build, and tests *after* the final edit. Only state results directly observed in stdout/stderr.
5. **Report Concisely:** Lead with the outcome, list changed files, and show exact verification commands and pass counts. Drop filler transitions and throat-clearing.
