---
id: "cost-016"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Purchase EC2 Instance Savings Plans for the baseline and use On-Demand for the remaining capacity."
  B: "Purchase Compute Savings Plans for the baseline and use Spot Instances for the remaining capacity."
  C: "Purchase Reserved Instances (Standard, 3-year, All Upfront) for all instances and scale manually."
  D: "Use On-Demand Instances for all capacity to retain flexibility."
answer: ["B"]
tags: ["savings-plans", "spot", "ec2", "cost", "compute-optimizer"]
---

A company runs a web application on EC2 that has a steady baseline of 20 instances running 24/7, plus a variable burst of up to 40 additional instances during business hours on weekdays. The instances run a mix of instance families and sizes that may change as the application evolves. Which purchasing strategy is MOST cost-effective?

### Explanation

**B is correct.** Compute Savings Plans offer up to 66% discount versus On-Demand and apply automatically across any EC2 instance family, size, region, OS, or tenancy, as well as Fargate and Lambda. This flexibility is ideal when the instance mix may change. Purchasing a Compute Savings Plan sized for the 20-instance baseline covers the committed workload at a deep discount, while Spot Instances can provide the burst capacity at up to 90% discount—accepting the possibility of interruption for the non-critical burst traffic.

**A is wrong** — EC2 Instance Savings Plans are tied to a specific instance family and region, which removes flexibility when the instance mix evolves. Compute Savings Plans offer equivalent or better discounts with more flexibility.

**C is wrong** — Standard Reserved Instances are locked to a specific instance type and AZ/region. Purchasing them for all capacity eliminates the flexibility needed for the variable burst workload and changing instance mix.

**D is wrong** — On-Demand pricing carries no discount and is the most expensive option for stable baseline workloads. It should only be used when commitments are truly impossible.
