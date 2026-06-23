---
id: "cost-026"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Enable AWS Trusted Advisor cost checks and follow the low-utilization EC2 instance recommendations."
  B: "Use AWS Compute Optimizer to analyze instance utilization metrics and right-size to the recommended instance types."
  C: "Purchase Compute Savings Plans to reduce the per-hour cost of the over-provisioned instances."
  D: "Enable AWS Cost Explorer and review the monthly EC2 spend trend report."
answer: ["B"]
tags: ["compute-optimizer", "right-sizing", "ec2", "cost"]
---

A company suspects that many of its EC2 instances are significantly over-provisioned. CPU utilization averages below 10% across the fleet, and memory utilization is similarly low. The operations team wants actionable, instance-specific recommendations to right-size the fleet while maintaining application performance. Which service provides the MOST specific and useful recommendations?

### Explanation

**B is correct.** AWS Compute Optimizer uses machine learning to analyze up to 14 days of CloudWatch utilization metrics (CPU, memory if the CloudWatch agent is installed, network, disk) and provides specific recommendations for each instance, including the recommended instance type, projected performance risk, and estimated monthly savings. It accounts for burstable instance credits, memory utilization, and workload patterns—making it far more precise than a simple threshold-based check.

**A is wrong** — AWS Trusted Advisor's low-utilization EC2 check flags instances where CPU utilization averaged below 10% over the past 14 days. While useful as a starting point, Trusted Advisor does not recommend specific replacement instance types or analyze memory and storage metrics. It identifies candidates but does not provide the actionable right-sizing recommendations that Compute Optimizer does.

**C is wrong** — Savings Plans reduce the per-hour cost of whichever instances are running but do not reduce the number or size of instances. Buying Savings Plans for over-provisioned instances locks in a discount on wasted capacity rather than eliminating the waste.

**D is wrong** — Cost Explorer shows spending trends and can identify anomalies or high-cost services, but it does not analyze individual instance utilization or recommend specific right-sizing actions. It is a financial visibility tool, not a right-sizing tool.
