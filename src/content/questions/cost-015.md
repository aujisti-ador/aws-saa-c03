---
id: "cost-015"
domain: "cost-optimized"
service: "Data Transfer"
difficulty: "medium"
type: "single"
options:
  A: "Use CloudFront to serve the assets instead of directly from the ALB."
  B: "Move the application to a single AZ to avoid cross-AZ charges."
  C: "Switch from ALB to NLB to reduce costs."
  D: "Enable compression on the ALB."
answer: ["A"]
tags: ["cloudfront", "data-transfer", "cost", "cdn"]
---

A company serves 50 TB/month of static and dynamic content from EC2 instances behind an ALB. Data transfer out costs are $4,500/month. Which architectural change MOST reduces data transfer costs?

### Explanation

**A is correct.** CloudFront's data transfer rates are significantly lower than EC2/ALB direct outbound rates ($0.085/GB vs $0.09/GB at lower tiers, with steeper discounts at higher tiers). More importantly, CloudFront caches static content at edge locations, reducing the amount of traffic that reaches the origin (ALB/EC2). For 50 TB/month with a mix of static and dynamic content, even modest cache hit rates significantly reduce origin data transfer.

**B is wrong** — a single AZ eliminates cross-AZ charges but creates a single point of failure. The small cross-AZ savings don't justify the availability risk.

**C is wrong** — NLB and ALB have similar pricing structures. The data transfer cost is from EC2 outbound, not the load balancer itself.

**D is wrong** — ALB doesn't support compression. CloudFront does, and compression would reduce the amount of data transferred.
