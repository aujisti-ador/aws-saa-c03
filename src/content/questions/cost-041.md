---
id: "cost-041"
domain: "cost-optimized"
service: "VPC"
difficulty: "medium"
type: "single"
options:
  A: "Data transfer between EC2 instances in different subnets within the same VPC is always free"
  B: "Data transfer between EC2 instances in different Availability Zones within the same VPC costs $0.01 per GB"
  C: "Data transfer between EC2 instances in different Availability Zones is free if they are in the same VPC"
  D: "Data transfer between EC2 instances costs $0.09 per GB regardless of whether they are in the same VPC or different VPCs"
answer: ["B"]
tags: ["vpc", "data-transfer", "cost", "availability-zones", "networking"]
---

A company runs a microservices application spread across multiple Availability Zones within a single VPC in us-east-1. The architecture team notices significant data transfer costs and traces them to inter-service communication. A cost optimization review is underway. Which statement correctly describes VPC inter-AZ data transfer pricing?

### Explanation

**B is correct.** The AWS VPC FAQ specifies that data transfer "between subnets in different Availability Zones" within the same region costs **$0.01 per GB**. This applies even within the same VPC. High-volume inter-AZ communication (e.g., microservices calling each other across AZs) can accumulate meaningful costs. Cost-conscious architects should consider localizing service communication within an AZ where possible, or using AZ-aware load balancing to reduce cross-AZ data transfer.

**A is wrong** because inter-AZ data transfer within the same VPC is NOT free. Even though the instances are in the same VPC, traffic crossing AZ boundaries incurs a $0.01/GB charge. This is a common cost trap when architects assume "same VPC = free" without accounting for AZ boundaries.

**C is wrong** for the same reason as A. Being in the same VPC does not make inter-AZ data transfer free. The AZ boundary is what triggers the data transfer charge, not the VPC boundary.

**D is wrong** because $0.09/GB is the standard internet data transfer out rate (from EC2 to the internet), not the inter-AZ rate within the same region. Inter-AZ transfers within the same region are $0.01/GB — significantly cheaper than internet egress, but not free.
