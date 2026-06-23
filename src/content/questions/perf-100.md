---
id: "perf-100"
domain: "performant"
service: "ECS"
difficulty: "medium"
type: "single"
options:
  A: "host network mode, which shares the host EC2 instance's network namespace with the container"
  B: "none network mode, which disables networking for containers that only need inter-process communication"
  C: "bridge network mode, which uses the Docker bridge network and port mapping on the host"
  D: "awsvpc network mode, which assigns each task its own Elastic Network Interface and private IP address"
answer: ["D"]
tags: ["ecs", "awsvpc", "networking", "task", "eni"]
---

A microservices team runs ECS tasks on Fargate. They need each task to have its own security group so that network traffic between services can be controlled at the task level. They also need each task to be directly addressable by its own IP address without NAT or port mapping. Which ECS network mode enables this?

### Explanation

**D is correct.** The awsvpc network mode is required for ECS on Fargate and is available for ECS on EC2. In awsvpc mode, each ECS task gets its own Elastic Network Interface (ENI) with a dedicated private IP address from the VPC subnet. This enables: (1) task-level security groups — you can attach specific security groups directly to each task's ENI, controlling traffic at the task level; (2) direct IP addressability — each task has its own IP, eliminating NAT and port-mapping complexity.

**A is wrong.** Host mode makes containers share the EC2 host's network namespace directly. While this provides the lowest latency, tasks use the host's IP address and port space — only one task can bind to a given port per host. Security groups are at the host level, not the task level. Host mode is also not supported on Fargate.

**B is wrong.** None network mode disables all networking for a container, making it unable to communicate with other services or be addressed from the network. This is only useful for batch jobs that need pure CPU/disk access with no network communication, which is the opposite of a networked microservices architecture.

**C is wrong.** Bridge mode uses Docker's virtual bridge network and requires port mapping (e.g., host port 8080 to container port 80). Security groups in bridge mode are attached to the EC2 host instance, not individual tasks. Multiple tasks on the same host share the host's security group, making task-level security group isolation impossible without separate host instances.
