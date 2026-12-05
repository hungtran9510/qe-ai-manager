---
name: benchmark-checklist
description: Rigorous verification checklist for k6 performance tests and latency/throughput claims. Prevents misleading benchmark numbers and ensures SLA compliance.
---

# Benchmark & Performance Verification Checklist

Never claim a performance result or speedup without completing this checklist.

## Rules
1. **Explicit Profile & Environment:** State exact VUs, duration/stages (`smoke`, `load`, `spike`), target URL, and whether it ran against a live endpoint, Docker, or local stub.
2. **Tail Latency Over Averages:** Always report `p(95)` / `p(99)` latency and `http_req_failed` error rate — never just `avg`.
3. **SLA Threshold Verification:** Evaluate results against explicit thresholds (e.g., `PerformanceRunner.evaluateSummaryFile(summaryPath, maxP95Ms, maxErrorRate)`).
4. **Noise & Warmup Awareness:** Distinguish cold-start / warmup iterations from steady-state stages; flag external network variance if running against public endpoints.
5. **Artifact Evidence:** Export `--summary-export` JSON and verify pass/fail status from the generated file.
