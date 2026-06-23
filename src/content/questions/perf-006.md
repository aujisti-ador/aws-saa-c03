---
id: "perf-006"
domain: "performant"
service: "ECS"
difficulty: "medium"
type: "single"
options:
  A: "Amazon ECS on EC2 — launch a cluster of EC2 instances and deploy containers on them."
  B: "Amazon EKS with managed node groups."
  C: "AWS Fargate — serverless compute for containers, no EC2 instances to manage."
  D: "AWS Lambda with container image support."
answer: ["C"]
tags: ["ecs", "fargate", "containers", "serverless", "cost"]
---

A startup wants to run containerized microservices. The team has limited operations experience and wants to minimize infrastructure management. They don't want to provision, patch, or scale EC2 instances. Which container compute option BEST meets their needs?

### Explanation

**C is correct.** AWS Fargate is a serverless compute engine for containers. You define your container task (CPU, memory, image), and Fargate handles all the underlying infrastructure — no EC2 instances to provision, patch, or scale. It integrates with both ECS and EKS. For a team that wants to focus on application code rather than infrastructure, Fargate eliminates cluster management entirely.

**A is wrong** because ECS on EC2 requires you to manage the EC2 instances — provisioning, patching, scaling the cluster, capacity planning. This defeats the goal of minimizing infrastructure management.

**B is wrong** because EKS with managed node groups reduces some EC2 management burden but still requires understanding Kubernetes (control plane, pods, services, etc.) and managing the node group infrastructure. It's significantly more complex than Fargate.

**D is wrong** because Lambda's container support is for function-as-a-service (FaaS) — short-lived, event-driven invocations with a 15-minute maximum. For long-running microservices that handle web traffic continuously, Lambda's execution model is not appropriate.
