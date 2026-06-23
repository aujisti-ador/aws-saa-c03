---
id: "cost-032"
domain: "cost-optimized"
service: "Fargate"
difficulty: "medium"
type: "single"
options:
  A: "Run the batch jobs on ECS Fargate with the x86_64 platform version using On-Demand capacity."
  B: "Run the batch jobs on ECS Fargate Spot with the ARM64 platform using Graviton2 processors."
  C: "Run the batch jobs on ECS Fargate On-Demand with ARM64 and purchase Compute Savings Plans."
  D: "Run the batch jobs on ECS EC2 launch type with Spot Instances and x86_64."
answer: ["B"]
tags: ["fargate", "fargate-spot", "graviton2", "arm64", "batch", "cost"]
---

A company runs nightly batch processing workloads in containers that take approximately 2 hours to complete. The workloads are fault-tolerant and can be retried if interrupted. The application code is compatible with both x86_64 and ARM64. The company wants the LOWEST possible Fargate cost per job run.

### Explanation

**B is correct.** This option combines two layers of cost reduction. Fargate Spot uses spare AWS capacity at discounts of up to 70% compared to Fargate On-Demand pricing, ideal for fault-tolerant batch workloads that can handle interruptions. ARM64 (Graviton2) Fargate tasks cost 20% less per vCPU-second and per GB-second of memory compared to equivalent x86_64 Fargate tasks. Together, these savings compound, potentially reducing the cost per task run by over 75% compared to x86_64 On-Demand Fargate.

**A is wrong** — Fargate On-Demand x86_64 is the most expensive configuration. It carries no discount over standard Fargate pricing and uses the higher-cost x86_64 architecture. This is the baseline, not the cost-optimized option.

**C is wrong** — Compute Savings Plans apply to Fargate usage and provide up to 50% discount, which is meaningful. However, Savings Plans require a 1- or 3-year commitment and cannot be combined with Fargate Spot pricing. Fargate Spot alone offers up to 70% discount without a commitment. For a batch workload tolerant of interruptions, Fargate Spot is cheaper than Compute Savings Plans applied to On-Demand.

**D is wrong** — ECS EC2 launch type with Spot Instances can be very cost-effective, but it requires managing EC2 instances, AMIs, cluster capacity providers, and container placement strategies—significantly more operational overhead than Fargate. The question asks specifically about Fargate, and ECS EC2 is a different compute model.
