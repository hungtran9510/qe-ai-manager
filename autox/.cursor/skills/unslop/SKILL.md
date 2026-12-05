---
name: unslop
description: Strip AI prose clichés, puffery, redundant comments, and bloated phrasing from documentation, PR descriptions, and responses.
---

# Unslop

Make technical writing crisp, factual, and human.

## Rules
1. **Cut Throat-Clearing:** Remove phrases like *"It's important to note that"*, *"In today's fast-paced world"*, *"Let's dive in"*, or *"Comprehensive end-to-end solution"*.
2. **Replace Vague Praise with Facts:** Instead of *"robust and scalable architecture"*, write *"layered TypeScript framework with Jest unit tests, Playwright E2E, and k6 SLA gates"*.
3. **Kill Redundant Comments:** Delete comments that restate the code (`// increment counter`). Keep comments only for non-obvious invariants or constraints.
4. **Short Sentences, Active Voice:** Prefer bullet points and tables over walls of prose.
