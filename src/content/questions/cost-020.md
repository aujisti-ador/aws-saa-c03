---
id: "cost-020"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Use a Spot Fleet with the lowest-price allocation strategy across multiple instance types and AZs."
  B: "Use a Spot Fleet with the capacity-optimized allocation strategy across multiple instance types and AZs."
  C: "Use a single large On-Demand Instance and partition the batch job into threads."
  D: "Use Reserved Instances across multiple AZs with Auto Scaling."
answer: ["B"]
tags: ["spot-fleet", "capacity-optimized", "allocation-strategy", "spot", "ec2", "cost"]
---

A company needs to run large-scale genomics batch jobs that require hundreds of EC2 instances simultaneously. The jobs are fault-tolerant but take 4 hours to complete, and frequent Spot interruptions would cause costly job restarts. The team wants to minimize interruptions while still using Spot pricing. Which configuration achieves this goal?

### Explanation

**B is correct.** The capacity-optimized allocation strategy tells the Spot Fleet to launch instances from the pools with the most available capacity at the time of the request. More available capacity means lower interruption probability because AWS is less likely to reclaim instances from pools that are not near capacity. For long-running batch jobs where interruptions are especially costly, capacity-optimized is the recommended strategy even if it does not always select the absolute cheapest pool.

**A is wrong** — The lowest-price strategy picks the cheapest Spot pools regardless of available capacity. Cheap pools are often cheap because they have high demand and limited supply, which makes them prone to higher interruption rates. For a 4-hour job, this increases the likelihood of costly restarts.

**C is wrong** — A single large On-Demand Instance does not achieve the scale needed (hundreds of instances) and On-Demand pricing eliminates the cost savings. Spot Instances are appropriate for fault-tolerant batch workloads.

**D is wrong** — Reserved Instances are a billing construct, not an interruption-prevention mechanism. They do not apply to spot-style interruptible workloads, and this option forfeits the significant cost savings of Spot pricing.
