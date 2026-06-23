---
id: "cost-012"
domain: "cost-optimized"
service: "Lambda"
difficulty: "easy"
type: "single"
options:
  A: "Use AWS Lambda Power Tuning to find the optimal memory/cost configuration."
  B: "Set Lambda memory to the maximum (10 GB) for fastest execution."
  C: "Set Lambda memory to the minimum (128 MB) for lowest cost."
  D: "Use Provisioned Concurrency for all functions."
answer: ["A"]
tags: ["lambda", "cost", "optimization", "power-tuning"]
---

A company wants to optimize the cost of their Lambda functions. Some functions are CPU-bound and others are I/O-bound. Which approach BEST determines the optimal memory configuration for each function?

### Explanation

**A is correct.** AWS Lambda Power Tuning is an open-source tool that runs your function with different memory configurations and measures execution time and cost. It produces a visualization showing the price/performance tradeoff, helping you choose the optimal memory setting. For CPU-bound functions, more memory (= more CPU) can actually reduce cost by completing faster.

**B is wrong** — maximum memory is wasteful for I/O-bound functions that don't need more CPU. Execution time stays the same but you pay for more memory per millisecond.

**C is wrong** — minimum memory starves CPU-bound functions, making them run much longer. The longer execution time can cost MORE than the savings from lower memory.

**D is wrong** — Provisioned Concurrency eliminates cold starts but doesn't optimize memory/cost. It actually adds cost by keeping environments warm even when not in use.
