---
id: "cost-007"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Compute Savings Plan (1-year) — applies to EC2, Fargate, and Lambda."
  B: "EC2 Instance Savings Plan — locked to an instance family in a region."
  C: "Standard Reserved Instances — locked to instance type, region, OS."
  D: "Convertible Reserved Instances — can change instance family."
answer: ["A"]
tags: ["savings-plans", "cost", "flexibility", "multi-service"]
---

A company runs a mix of EC2 instances, Fargate tasks, and Lambda functions. They want to commit to a fixed hourly spend for 1 year to get a discount, but need flexibility to change instance types, regions, and compute services over time. Which option provides the MOST flexibility?

### Explanation

**A is correct.** Compute Savings Plans offer up to 66% savings and apply across EC2 (any instance family, size, OS, tenancy, region), Fargate, and Lambda. This is the most flexible commitment option — you commit to a $/hour spend and any qualifying compute usage is automatically discounted.

**B is wrong** — EC2 Instance SP locks you to a specific instance family in a specific region (e.g., m5 in us-east-1). It gives slightly higher discount (~72%) but much less flexibility.

**C is wrong** — Standard RIs lock you to a specific instance type, region, and OS with no ability to change.

**D is wrong** — Convertible RIs allow changing instance families (within the same region and OS) but don't cover Fargate or Lambda and offer lower discounts than Compute Savings Plans.
