---
id: "cost-010"
domain: "cost-optimized"
service: "CloudWatch"
difficulty: "medium"
type: "single"
options:
  A: "AWS Compute Optimizer"
  B: "AWS Trusted Advisor"
  C: "AWS Cost Explorer"
  D: "Amazon CloudWatch metrics"
answer: ["A"]
tags: ["compute-optimizer", "rightsizing", "cost", "ml"]
---

A company suspects many of their EC2 instances are over-provisioned. They want ML-based recommendations for optimal instance types based on actual utilization data. Which service provides this?

### Explanation

**A is correct.** AWS Compute Optimizer uses machine learning to analyze CloudWatch metrics (CPU, memory, network, disk) and recommends optimal instance types. It identifies over-provisioned and under-provisioned instances and provides estimated savings. It also covers Auto Scaling groups, Lambda functions, and EBS volumes.

**B is wrong** — Trusted Advisor includes basic cost optimization checks (e.g., "low utilization instances") but doesn't use ML or provide instance type change recommendations.

**C is wrong** — Cost Explorer shows spending trends and forecasts but doesn't analyze instance utilization or recommend rightsizing.

**D is wrong** — CloudWatch provides the raw metrics but doesn't analyze them or make recommendations. Compute Optimizer consumes CloudWatch data for its analysis.
