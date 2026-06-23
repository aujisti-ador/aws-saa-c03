---
id: "cost-047"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Use a Spot Fleet with the lowest-price allocation strategy targeting a single instance type"
  B: "Use a Spot Fleet with the capacity-optimized allocation strategy across multiple instance types and Availability Zones"
  C: "Use On-Demand Instances with Auto Scaling to handle interruptions"
  D: "Use Reserved Instances to guarantee capacity for the batch workload"
answer: ["B"]
tags: ["spot", "spot-fleet", "batch", "availability"]
---

A data analytics company runs nightly batch jobs that process log files and are fault-tolerant — the framework automatically checkpoints progress and retries failed tasks. The jobs typically require 500 vCPUs for 4–6 hours each night. The team has experienced Spot interruptions that stalled jobs when all instances of a single type were reclaimed simultaneously. Which Spot Fleet configuration minimizes cost while also reducing the risk of mass interruptions?

### Explanation

**B is correct.** The `capacity-optimized` allocation strategy selects instance pools with the most available spare capacity, which reduces the probability of interruption. Diversifying across multiple instance types and Availability Zones further limits the blast radius — AWS is unlikely to reclaim all pool types at the same time. For fault-tolerant batch workloads at scale, this combination delivers low cost and high availability.

**A is wrong** because the `lowest-price` strategy targets the cheapest pool regardless of available capacity depth. A single instance type in one pool is highly susceptible to mass interruption when that pool's capacity is exhausted, exactly the problem described.

**C is wrong** because On-Demand Instances are not interrupted but are significantly more expensive than Spot. A fault-tolerant workload that can handle interruptions should use Spot to maximize savings.

**D is wrong** because Reserved Instances provide pricing discounts for steady, continuous workloads running 24/7. A nightly 4–6 hour batch job would leave reserved capacity idle most of the day, making this a poor cost choice. RIs also do not guarantee capacity in the same way Capacity Reservations do.
