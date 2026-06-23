---
id: "cost-003"
domain: "cost-optimized"
service: "Lambda"
difficulty: "easy"
type: "single"
options:
  A: "Migrate to a t3.micro EC2 instance running continuously."
  B: "Keep using Lambda — it's already serverless and highly cost-optimized for this pattern."
  C: "Use AWS Fargate on a scheduled task that runs only when needed."
  D: "Use Lambda with a 1-year Compute Savings Plan."
answer: ["B"]
tags: ["lambda", "serverless", "cost", "event-driven"]
---

A company's image resizing function is triggered by S3 uploads. On average, it runs 200 times per day, each execution lasting about 500ms. The function uses 256MB of memory. Which compute option is MOST cost-effective for this workload?

### Explanation

**B is correct.** Lambda charges only for actual execution time (billed per millisecond) and the number of invocations. At 200 invocations/day × 500ms × 256MB ≈ 25 GB-seconds/day. With the Lambda free tier (400,000 GB-seconds/month free) and beyond-free pricing, this is extremely cheap — often a few cents per month. No infrastructure management, no idle compute costs between invocations.

**A is wrong** because an EC2 t3.micro instance runs 24/7, costing ~$8/month even though it's only doing useful work for 200 × 0.5s = 100 seconds per day. That's less than 0.12% utilization — enormous waste.

**C is wrong** because Fargate on a scheduled task is appropriate for longer-running batch workloads (minutes to hours). For 500ms event-driven invocations, Fargate's startup time (tens of seconds) would exceed the actual work time. Lambda is purpose-built for this pattern.

**D is wrong** because Lambda Compute Savings Plans are beneficial at high consistent scale (e.g., millions of invocations continuously). At 200 invocations/day, you likely haven't exceeded the free tier; a Savings Plan commitment would lock you in unnecessarily.
