---
id: "cost-018"
domain: "cost-optimized"
service: "EC2"
difficulty: "easy"
type: "single"
options:
  A: "On-Demand Instances with Auto Scaling set to terminate instances after 8 hours."
  B: "Reserved Instances (1-year, Standard) for full coverage of the dev fleet."
  C: "Spot Instances with a Spot Fleet using the capacity-optimized allocation strategy."
  D: "Compute Savings Plans committed to the full dev fleet size."
answer: ["C"]
tags: ["spot", "spot-fleet", "dev-test", "ec2", "cost"]
---

A company runs a development environment that processes nightly batch jobs using 100 EC2 instances for approximately 6 hours each night. The jobs are fault-tolerant and can be restarted if interrupted. The team wants the MOST cost-effective solution.

### Explanation

**C is correct.** Spot Instances offer discounts of up to 90% off On-Demand pricing and are ideal for fault-tolerant, interruptible workloads like batch processing. The capacity-optimized allocation strategy directs the Spot Fleet to launch instances from the Spot capacity pools with the most available capacity, which minimizes the likelihood of interruption during the job run. Since the batch jobs can be restarted, any interruptions are acceptable.

**A is wrong** — On-Demand Instances carry full price with no discount. Auto Scaling termination rules do not reduce the per-hour rate; they just limit runtime. This is significantly more expensive than Spot.

**B is wrong** — Standard Reserved Instances require a 1-year commitment and are cost-effective only for instances running close to 24/7. For 6 hours per night (~25% utilization), Reserved Instances would be wasted for the remaining 18 hours each day.

**D is wrong** — Compute Savings Plans are billed for the committed spend whether or not compute is consumed. Committing to 100 instances for a workload running only 6 hours/night means paying for ~75% of capacity that is never used.
