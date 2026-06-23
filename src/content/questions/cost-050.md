---
id: "cost-050"
domain: "cost-optimized"
service: "EC2"
difficulty: "easy"
type: "single"
options:
  A: "Purchase EC2 Capacity Reservations in the target Availability Zone"
  B: "Purchase Standard Reserved Instances in the target Availability Zone"
  C: "Purchase Compute Savings Plans"
  D: "Enable EC2 Auto Scaling with On-Demand capacity"
answer: ["A"]
tags: ["capacity-reservations", "guaranteed-capacity", "compliance"]
---

A healthcare company is planning a large-scale data migration that must complete within a specific maintenance window next month. Regulatory requirements mandate that the migration cannot be delayed or interrupted, so the team must guarantee access to 100 `c6i.4xlarge` instances in a specific Availability Zone on the migration date. Cost is a secondary concern. Which option guarantees instance capacity in the target Availability Zone with no discount dependency?

### Explanation

**A is correct.** EC2 On-Demand Capacity Reservations guarantee that the specified number and type of instances are available in a chosen Availability Zone whenever needed. They do not expire and capacity is held immediately upon creation. Capacity Reservations carry no commitment discount on their own — you pay On-Demand rates — but they are the only mechanism that provides a hard guarantee of instance availability.

**B is wrong** because Zonal Reserved Instances do provide a capacity reservation in a specific AZ along with a billing discount. However, purchasing RIs now for a one-time migration next month is economically inefficient — you are committed to a 1- or 3-year term for a workload that runs once. The question also emphasizes capacity guarantee over cost. Capacity Reservations are the more precise tool here.

**C is wrong** because Compute Savings Plans apply as a billing discount on actual usage; they do not reserve or guarantee capacity. If EC2 capacity is constrained in the AZ during the migration window, Savings Plans provide no remedy.

**D is wrong** because Auto Scaling does not guarantee that requested instance types are available in a specific AZ. During periods of high regional demand, Auto Scaling launch attempts can fail with an InsufficientInstanceCapacity error.
