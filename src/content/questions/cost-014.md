---
id: "cost-014"
domain: "cost-optimized"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "Enable DynamoDB Auto Scaling on provisioned capacity."
  B: "Switch to on-demand capacity mode."
  C: "Reserved capacity for DynamoDB."
  D: "Manually adjust WCU/RCU daily based on traffic forecasts."
answer: ["B"]
tags: ["dynamodb", "on-demand", "cost", "variable"]
---

A startup's DynamoDB table has highly variable traffic — near zero most of the day with unpredictable bursts of thousands of requests. They are currently over-provisioning with provisioned capacity to avoid throttling, wasting money during quiet periods. Which change MOST reduces cost?

### Explanation

**B is correct.** DynamoDB on-demand mode charges per-request with no minimum capacity. During quiet periods, you pay almost nothing. During bursts, DynamoDB instantly accommodates the traffic without throttling. For unpredictable workloads with significant idle time, on-demand is often cheaper than provisioned capacity that must be set for peak load.

**A is wrong** — Auto Scaling adjusts provisioned capacity based on utilization but has a reaction delay (minutes). For sudden bursts, auto scaling may not react fast enough, causing throttling. It also won't scale to zero during truly quiet periods.

**C is wrong** — DynamoDB Reserved Capacity requires 1-year commitment at a fixed throughput level. Not suitable for highly variable workloads with significant idle time.

**D is wrong** — manual daily adjustments are operationally burdensome and can't respond to unpredictable intra-day bursts.
