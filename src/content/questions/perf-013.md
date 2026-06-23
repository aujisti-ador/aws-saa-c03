---
id: "perf-013"
domain: "performant"
service: "Global Accelerator"
difficulty: "hard"
type: "single"
options:
  A: "AWS Global Accelerator — routes traffic over the AWS backbone to the nearest healthy endpoint."
  B: "CloudFront — caches content at edge locations."
  C: "Route 53 latency-based routing."
  D: "Multiple ALBs in each region with manual DNS updates."
answer: ["A"]
tags: ["global-accelerator", "performance", "networking", "global"]
---

A company's real-time gaming API runs in us-east-1 and eu-west-1. They need to route players to the closest healthy region with static anycast IP addresses that don't change, and traffic must use the AWS backbone (not public internet) for consistent low-latency. Which service meets ALL these requirements?

### Explanation

**A is correct.** AWS Global Accelerator provides two static anycast IP addresses that route traffic to the nearest healthy endpoint via the AWS global backbone network. It performs health checks and automatically fails over to the next closest region. The static IPs never change — ideal for gaming clients that need stable endpoints.

**B is wrong** — CloudFront is a CDN optimized for cacheable content. Real-time gaming API traffic is dynamic and uncacheable. Also, CloudFront uses DNS-based routing, not static anycast IPs.

**C is wrong** — Route 53 latency routing directs users to the lowest-latency region but uses DNS (which can be cached, causing stale routing) and doesn't provide static IPs or AWS backbone routing.

**D is wrong** — manual DNS updates don't provide automatic failover, static IPs, or AWS backbone routing.
