---
id: "perf-037"
domain: "performant"
service: "ECS"
difficulty: "hard"
type: "multi"
options:
  A: "Use Fargate Spot as the base capacity provider with a weight of 100 to run all tasks at reduced cost."
  B: "Configure a Capacity Provider Strategy with Fargate as the base provider and Fargate Spot as an additional provider with a higher weight."
  C: "Set the ECS task definition CPU and memory to the smallest Fargate-supported values to minimize cost per task."
  D: "Enable ECS Cluster Auto Scaling backed by an EC2 Auto Scaling Group to replace failed Fargate Spot tasks automatically."
  E: "Configure Service Auto Scaling with a target-tracking policy to scale task count based on ALB RequestCountPerTarget."
answer: ["B", "E"]
tags: ["ecs", "fargate", "fargate-spot", "capacity-providers", "auto-scaling"]
---

A company runs a batch-processing ECS service that processes user-uploaded files. The workload is cost-sensitive and tolerant of occasional task interruptions, but the team wants to maintain a minimum guaranteed capacity at all times. The service must also scale out automatically when upload volume increases. Select TWO configurations that TOGETHER provide cost optimization and automatic scaling while maintaining baseline availability.

### Explanation

**B is correct.** A Capacity Provider Strategy with Fargate as the base provider (base=1 or more, ensuring minimum guaranteed tasks) and Fargate Spot with a higher weight (e.g., weight=4) runs the majority of tasks on Spot (up to 70% cheaper) while keeping a minimum number of tasks on standard Fargate that cannot be interrupted. This balances cost reduction with baseline availability.

**E is correct.** ECS Service Auto Scaling with a target-tracking policy based on `ALBRequestCountPerTarget` automatically adjusts the number of running tasks in response to actual upload traffic. When upload volume increases, the service scales out; when it drops, the service scales in. This directly addresses the automatic scaling requirement.

**A is wrong** because using Fargate Spot exclusively (weight=100, no Fargate base) means all tasks can be interrupted simultaneously, eliminating the "minimum guaranteed capacity" requirement. Even a brief total outage during a Spot reclamation event would violate the baseline availability goal.

**C is wrong** because right-sizing the task CPU and memory is a valid cost optimization practice but is independent of capacity management and auto scaling. It reduces cost per task but does not address interruption resilience or automatic scaling of task count in response to load.

**D is wrong** because Cluster Auto Scaling backed by EC2 ASGs is for managing EC2 container instances — it is not applicable to Fargate tasks. Fargate abstracts the underlying infrastructure; there are no EC2 container instances to manage. Using EC2 Auto Scaling groups alongside Fargate would add unnecessary complexity.
