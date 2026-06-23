---
id: "perf-106"
domain: "performant"
service: "ECS"
difficulty: "hard"
type: "single"
options:
  A: "Use a single Fargate capacity provider with 100% weight for all services"
  B: "Use ECS Capacity Providers with an EC2 ASG capacity provider (base=2, weight=3) and a Fargate capacity provider (weight=1) to blend instance types"
  C: "Use ECS Capacity Providers with a FARGATE base of 10 and a FARGATE_SPOT weight of 0 to run all tasks on standard Fargate"
  D: "Configure a Capacity Provider strategy with FARGATE as the base provider and FARGATE_SPOT as the weight provider to run most tasks on Spot with guaranteed minimum on standard Fargate"
answer: ["D"]
tags: ["ecs", "capacity-providers", "fargate-spot", "base", "weight", "cost"]
---

A team runs an ECS service that requires at least 5 tasks running at all times for reliability, but wants to run additional capacity on Fargate Spot to reduce costs. They need a capacity provider strategy that guarantees a minimum number of standard Fargate tasks while scaling additional tasks on the cheaper Fargate Spot capacity. Which ECS Capacity Provider strategy achieves this?

### Explanation

**D is correct.** ECS Capacity Provider strategies support two parameters per provider: base (the minimum number of tasks that must run on this provider before any weight-based distribution) and weight (the relative proportion of additional tasks to assign to each provider). By setting FARGATE with base=5 and FARGATE_SPOT with weight=1 (and FARGATE weight=0 or low), ECS launches the first 5 tasks on standard Fargate (guaranteed, uninterruptible), then routes all additional scale-out tasks to FARGATE_SPOT for cost savings. This achieves the required reliability floor with cost-optimized burst capacity.

**A is wrong.** A single Fargate capacity provider with 100% weight uses only standard Fargate for all tasks. This is the most reliable option but misses the cost-saving opportunity of Fargate Spot for burst capacity. The team explicitly wants to leverage Spot for additional tasks beyond the guaranteed minimum.

**B is wrong.** This answer describes mixing EC2 ASG and Fargate capacity providers, not Fargate and Fargate Spot. The scenario uses Fargate-based workloads — there is no mention of EC2-based ECS capacity. Mixing EC2 ASG and Fargate adds unnecessary complexity (EC2 patch management, node draining, AMI updates) when the team's workload is already Fargate-native.

**C is wrong.** Setting FARGATE_SPOT weight=0 means no tasks are scheduled on Fargate Spot — all tasks run on standard FARGATE. A weight of 0 effectively removes that provider from consideration for task placement. This contradicts the goal of using Fargate Spot for additional capacity.
