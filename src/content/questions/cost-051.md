---
id: "cost-051"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Use AWS Compute Optimizer recommendations to identify under-provisioned instances and upgrade them"
  B: "Use AWS Compute Optimizer recommendations to identify over-provisioned instances and downsize or change to more efficient instance types"
  C: "Enable AWS Cost Explorer and filter by EC2 service to identify the most expensive instances"
  D: "Purchase Convertible Reserved Instances and exchange them for smaller instance types"
answer: ["B"]
tags: ["compute-optimizer", "right-sizing", "ec2", "cost-optimization"]
---

A company has a fleet of 200 EC2 instances that were provisioned 18 months ago based on estimated peak load. Actual CloudWatch metrics show that the average CPU utilization across the fleet is below 15% and memory utilization is below 20%. A solutions architect is tasked with reducing EC2 costs without impacting application performance. Which action provides data-driven recommendations to safely right-size these instances?

### Explanation

**B is correct.** AWS Compute Optimizer analyzes historical EC2 utilization metrics from Amazon CloudWatch (CPU, memory via CloudWatch agent, network, disk) over the past 14 days (minimum 3 days required) and produces machine-learning-based recommendations for optimal instance type and size. Downsizing or changing to more efficient families (such as Graviton) for over-provisioned instances directly reduces cost while maintaining performance headroom.

**A is wrong** because the scenario describes over-provisioned (idle) instances, not under-provisioned ones. Upgrading already over-provisioned instances would increase cost, not reduce it.

**C is wrong** because Cost Explorer shows spending amounts and trends but does not analyze utilization metrics or generate right-sizing recommendations. It cannot tell you whether an expensive instance is correctly sized or wastefully over-provisioned.

**D is wrong** because Convertible Reserved Instances allow you to exchange for a different configuration, but they are a billing discount mechanism, not a right-sizing analysis tool. You must first determine the correct size before purchasing or exchanging any RI. Purchasing RIs before right-sizing could lock in discounts on still-oversized instances.
