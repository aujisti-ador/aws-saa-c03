---
id: "cost-001"
domain: "cost-optimized"
service: "EC2"
difficulty: "easy"
type: "single"
options:
  A: "On-Demand Instances"
  B: "Reserved Instances (1-year, No Upfront)"
  C: "Spot Instances"
  D: "Savings Plans (Compute, 1-year, No Upfront)"
answer: ["C"]
tags: ["ec2", "spot", "cost", "batch"]
---

A company runs a large batch data processing job every weekend. The job can be interrupted and restarted without data loss. The team wants to minimize the compute cost as much as possible. Which EC2 purchasing option provides the GREATEST discount?

### Explanation

**C is correct.** Spot Instances offer discounts of up to **90% off** On-Demand pricing by using spare EC2 capacity. They can be interrupted by AWS with a 2-minute warning, but since the job is designed to handle interruptions (checkpoint/restart), Spot is ideal. Batch workloads with flexible timing are the textbook Spot use case.

**A is wrong** because On-Demand has no commitment discount — it's the full price. It's appropriate for unpredictable workloads that cannot be interrupted, not for restartable batch jobs.

**B is wrong** because Reserved Instances provide 30–60% savings for steady-state workloads run 24/7. A weekend batch job runs perhaps 2 days/week — you'd be paying for reserved capacity that sits idle the other 5 days.

**D is wrong** because Compute Savings Plans offer flexibility and 66% savings compared to On-Demand, which is significant — but Spot savings of up to 90% are even greater. Savings Plans are most valuable for steady workloads that run continuously.
