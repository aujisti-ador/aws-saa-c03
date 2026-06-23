---
id: "perf-036"
domain: "performant"
service: "ECS"
difficulty: "medium"
type: "single"
options:
  A: "Use ECS on EC2 with a Spot Fleet to reduce cost; manually adjust task counts before anticipated load increases."
  B: "Use ECS on AWS Fargate and configure Service Auto Scaling based on CPU and memory metrics to automatically adjust task count."
  C: "Use ECS on AWS Fargate Spot to automatically scale task count and reduce cost by up to 70% over standard Fargate pricing."
  D: "Use Amazon EKS with Fargate profiles so that Kubernetes horizontal pod autoscaling manages scale-out automatically."
answer: ["B"]
tags: ["ecs", "fargate", "auto-scaling", "capacity-providers"]
---

A company runs a containerized web application on Amazon ECS. Traffic increases significantly during business hours and drops at night. The operations team wants to automatically scale the number of running tasks based on actual CPU utilization without managing the underlying EC2 instances. Which configuration BEST provides automatic, demand-driven task scaling with the LEAST operational overhead?

### Explanation

**B is correct.** AWS Fargate removes the need to provision and manage EC2 instances — AWS handles the underlying infrastructure. ECS Service Auto Scaling (backed by Application Auto Scaling) monitors CloudWatch metrics such as `ECSServiceAverageCPUUtilization` and automatically increases or decreases the number of running Fargate tasks. This combination eliminates EC2 management overhead while providing fully automated, metric-driven scaling exactly matched to demand.

**A is wrong** because while EC2 Spot Fleets can reduce cost, managing Spot capacity, handling Spot interruptions, and manually scaling task counts before anticipated events all increase operational overhead. The question specifically asks for automatic scaling with the least operational overhead.

**C is wrong** because Fargate Spot uses spare Fargate capacity at reduced prices but can be interrupted with a 2-minute warning. This makes it unsuitable as the sole compute tier for a user-facing web application where interruptions degrade the user experience. Fargate Spot is appropriate as a secondary capacity strategy, not a primary one, for availability-sensitive workloads.

**D is wrong** because EKS with Fargate profiles and Kubernetes HPA is a valid approach but introduces significantly more operational complexity: Kubernetes cluster management, pod autoscaling configuration, and Fargate profile management. The question asks for the least operational overhead, which ECS with Service Auto Scaling delivers more simply than a full Kubernetes deployment.
