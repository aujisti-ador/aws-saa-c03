---
id: "cost-049"
domain: "cost-optimized"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "Purchase Standard Reserved Instances for the baseline and use On-Demand for the peak"
  B: "Purchase Convertible Reserved Instances for the baseline and use Spot Instances for the peak"
  C: "Purchase Standard Reserved Instances for the baseline, use Spot Instances for the peak, and sell unused Standard RIs on the Reserved Instance Marketplace during low periods"
  D: "Use only Compute Savings Plans to cover both baseline and peak with automatic scaling"
answer: ["C"]
tags: ["reserved-instances", "spot", "ri-marketplace", "cost-optimization"]
---

A financial services company runs a trading analytics platform that requires exactly 20 EC2 `r6i.2xlarge` instances continuously and scales up to 50 instances during market-hours peak processing. The instance family and Region will not change for the next 12 months. The team wants to minimize cost, and the workload at peak is fault-tolerant and can handle interruptions. What is the MOST cost-effective purchasing strategy?

### Explanation

**C is correct.** Purchasing Standard Reserved Instances for the 20-instance steady-state baseline provides the maximum discount (up to 72%) for a fixed instance type and Region. Using Spot Instances for the additional 30 peak instances minimizes the cost of burst capacity since the peak workload is fault-tolerant. If business needs shift and some Standard RIs go unused during low periods, they can be listed on the Reserved Instance Marketplace to recover cost — a key advantage Standard RIs have over Convertible RIs.

**A is wrong** because On-Demand pricing for the 30 peak instances is significantly more expensive than Spot pricing. Since the peak workload is fault-tolerant and interruptible, there is no reason to pay full On-Demand rates.

**B is wrong** because Convertible Reserved Instances offer less savings than Standard RIs (approximately 54% vs 72%) when the instance family and Region are fixed for 12 months. The extra flexibility of Convertible RIs has no value here, and their inability to be sold on the RI Marketplace is a disadvantage.

**D is wrong** because Compute Savings Plans provide broad flexibility but at a lower discount ceiling than Standard RIs for a fixed workload. Additionally, Savings Plans do not guarantee capacity and work differently from RIs — they apply as a billing discount, not as a reservation. Using only Savings Plans would miss the maximum savings achievable for the stable baseline.
