---
id: "perf-104"
domain: "performant"
service: "EKS"
difficulty: "hard"
type: "single"
options:
  A: "All pods in the EKS cluster run on Fargate by default; node groups are optional"
  B: "A Fargate profile must be created with selectors that match pod namespaces and labels; only matching pods run on Fargate"
  C: "Fargate profiles apply to all pods in the cluster regardless of namespace or labels"
  D: "EKS Fargate profiles require pods to use hostNetwork: true in their pod spec"
answer: ["B"]
tags: ["eks", "fargate", "fargate-profile", "pod-scheduling", "kubernetes"]
---

A platform team runs an EKS cluster with both EC2 worker nodes and Fargate capacity. They want specific microservices pods in the "payments" namespace to run on Fargate for serverless management, while other pods in the "analytics" namespace continue running on EC2 node groups. How does the EKS Fargate profile enable this selective pod scheduling?

### Explanation

**B is correct.** EKS Fargate profiles define selectors that specify which pods should run on Fargate based on Kubernetes namespace and optional label matches. When a pod is created, EKS checks if any Fargate profile selector matches the pod's namespace and labels. If a match is found, the pod is scheduled on Fargate infrastructure. If no profile matches, the pod is scheduled on the available EC2 node groups. This selective matching allows teams to run specific workloads on Fargate while keeping others on EC2 within the same cluster.

**A is wrong.** Fargate is not the default for EKS clusters. By default, EKS clusters run pods on EC2 node groups. Fargate must be explicitly configured by creating one or more Fargate profiles. Without a Fargate profile, no pods will run on Fargate.

**C is wrong.** Fargate profiles are namespace and label-scoped, not cluster-wide. A Fargate profile with a selector for namespace "payments" will only affect pods in the payments namespace. Pods in the analytics namespace with no matching Fargate profile selector are scheduled on EC2 node groups. Fargate profiles are explicitly selective.

**D is wrong.** EKS Fargate does not support hostNetwork: true. Pods running on Fargate must use the default pod networking (each pod gets its own network namespace using the VPC CNI). Fargate pods that specify hostNetwork: true will fail to schedule.
