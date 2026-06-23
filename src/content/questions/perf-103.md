---
id: "perf-103"
domain: "performant"
service: "ECS"
difficulty: "hard"
type: "single"
options:
  A: "Use Fargate Spot for all tasks to minimize cost; Fargate Spot guarantees the same availability as standard Fargate"
  B: "Use Fargate Spot for batch and non-critical tasks to reduce cost; accept that tasks may be interrupted with a 2-minute warning"
  C: "Use Fargate Spot only for stateful tasks that can save checkpoints, since stateless tasks cannot handle interruptions"
  D: "Use standard Fargate for all batch tasks because batch jobs must not be interrupted under any circumstances"
answer: ["B"]
tags: ["ecs", "fargate-spot", "batch", "cost", "interruption"]
---

A data processing company runs daily batch transformation jobs using ECS on Fargate. The jobs process large datasets and can be restarted from checkpoints if interrupted. The team wants to reduce compute costs for these non-time-critical jobs while accepting some availability trade-offs. What is the BEST recommendation for using Fargate Spot?

### Explanation

**B is correct.** Fargate Spot uses spare Fargate capacity at discounts of up to 70% compared to standard Fargate pricing. Like EC2 Spot, Fargate Spot tasks can be interrupted by AWS with a 2-minute warning when capacity is reclaimed. This trade-off is acceptable for batch jobs that can be restarted from checkpoints — the job can be designed to handle interruptions gracefully using checkpoint/restart logic, achieving significant cost savings. Fargate Spot is the right tool for interruptible, fault-tolerant batch workloads.

**A is wrong.** Fargate Spot does NOT guarantee the same availability as standard Fargate. Standard Fargate provides on-demand capacity with no interruption risk. Fargate Spot runs on spare capacity and can be interrupted when AWS needs the capacity back. For workloads requiring guaranteed availability (like user-facing APIs), standard Fargate is required.

**C is wrong.** This answer reverses the recommendation. Stateless tasks are actually BETTER candidates for Fargate Spot because they hold no persistent state that would be lost during an interruption. Stateful tasks that maintain in-memory state without checkpointing are more challenging to make interruptible. Well-designed batch jobs (stateless or with checkpoint support) are the ideal Fargate Spot use case.

**D is wrong.** Batch jobs that can be restarted from checkpoints do not need guaranteed availability — they can tolerate interruptions. Using standard Fargate for all batch tasks wastes the cost-saving opportunity of Fargate Spot. The question explicitly states the jobs can be restarted from checkpoints, making Fargate Spot appropriate.
