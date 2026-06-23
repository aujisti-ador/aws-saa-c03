---
id: "cost-048"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Compute Savings Plans"
  B: "EC2 Instance Savings Plans"
  C: "Standard Reserved Instances"
  D: "Convertible Reserved Instances"
answer: ["A"]
tags: ["savings-plans", "compute-savings-plans", "flexibility"]
---

A company has a microservices platform running on EC2 across multiple AWS Regions. Over the next year the team plans to migrate several services from x86 instance types to AWS Graviton (ARM64) and shift some workloads to AWS Lambda and AWS Fargate as part of a containerization initiative. They want the maximum pricing discount possible while retaining the flexibility to change instance families, sizes, Regions, and compute services without penalty. Which purchasing option best meets these requirements?

### Explanation

**A is correct.** Compute Savings Plans provide up to 66% savings compared to On-Demand pricing and automatically apply to EC2 (any instance family, size, tenancy, or OS), AWS Lambda, and AWS Fargate — across all AWS Regions. This makes them ideal when the team plans to shift between instance types, architectures (x86 → ARM64), and compute services during the commitment period.

**B is wrong** because EC2 Instance Savings Plans offer a slightly higher discount (up to 72%) but are locked to a specific instance family and AWS Region. Switching to Graviton or a different family in the same Region would not be covered, and cross-Region moves would lose the discount entirely.

**C is wrong** because Standard Reserved Instances are locked to a specific instance type, Region, and OS. They offer up to 72% savings but provide no flexibility for family changes or service shifts. They can be sold on the Reserved Instance Marketplace, but that adds complexity.

**D is wrong** because Convertible Reserved Instances allow attribute changes (family, OS, tenancy) but only within EC2, not across Lambda or Fargate. They also offer a lower maximum discount (~54%) than Compute Savings Plans and cannot be sold on the Marketplace.
