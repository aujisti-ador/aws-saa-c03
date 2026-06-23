---
id: "cost-011"
domain: "cost-optimized"
service: "VPC"
difficulty: "medium"
type: "single"
options:
  A: "Use VPC endpoints for S3 and DynamoDB to avoid NAT Gateway data processing charges."
  B: "Use a larger NAT Gateway instance for better throughput."
  C: "Route all traffic through a VPN to reduce charges."
  D: "Move all resources to public subnets to eliminate NAT."
answer: ["A"]
tags: ["vpc", "endpoint", "nat", "cost", "data-transfer"]
---

A company's data analytics application in private subnets transfers 10 TB/month to S3 through a NAT Gateway. The NAT Gateway data processing charges are $450/month. Which change MOST reduces this cost?

### Explanation

**A is correct.** Gateway VPC Endpoints for S3 are free — no hourly charge and no data processing charge. By adding a Gateway Endpoint and updating route tables, S3 traffic bypasses the NAT Gateway entirely. This eliminates the $0.045/GB × 10,000 GB = $450/month in NAT data processing charges.

**B is wrong** — NAT Gateway doesn't have "instance sizes." It auto-scales throughput. Regardless, changing throughput doesn't reduce data processing charges.

**C is wrong** — VPN has its own costs and routing traffic through it doesn't reduce data processing charges.

**D is wrong** — moving to public subnets eliminates NAT but opens resources to the internet, violating security best practices for analytics workloads.
