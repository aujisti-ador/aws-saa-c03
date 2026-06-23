---
id: "cost-017"
domain: "cost-optimized"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "Purchase Standard Reserved Instances (1-year, No Upfront) for all 50 instances."
  B: "Purchase Convertible Reserved Instances (3-year, All Upfront) for all 50 instances."
  C: "Purchase Compute Savings Plans committed to the equivalent of 50 instances and use On-Demand for any overflow."
  D: "Purchase EC2 Instance Savings Plans for 30 instances and On-Demand for the remaining 20."
answer: ["B"]
tags: ["reserved-instances", "savings-plans", "convertible", "ec2", "cost"]
---

A company runs exactly 50 m5.xlarge instances in us-east-1 for a mission-critical application that has been stable for three years with no planned changes to instance type or region. Finance requires the maximum possible discount. Which purchasing option achieves the LOWEST total cost?

### Explanation

**B is correct.** Convertible Reserved Instances with a 3-year All Upfront commitment provide up to 54% discount compared to On-Demand, which is the deepest discount available for Reserved Instances. Since the workload is stable, mission-critical, and has not changed instance type or region in three years, the inflexibility of Convertible RIs (which can actually be exchanged if needed) is acceptable. All Upfront payments maximize the discount because no financing cost is carried by AWS. For a truly stable, long-running workload, this beats Compute Savings Plans (max ~66% but with a 3-year commitment, vs ~54% for Convertible RI 3-year, though Compute Savings Plans at 3-year can slightly exceed RI discounts depending on instance type).

**A is wrong** — 1-year Standard Reserved Instances offer less discount than 3-year commitments, and No Upfront payment carries a financing charge compared to All Upfront, resulting in a higher total cost.

**C is wrong** — Compute Savings Plans at 3-year All Upfront do provide deep discounts (~66%) but Convertible Reserved Instances at 3-year All Upfront for a single stable instance type in one region may offer comparable or deeper discounts specifically for that instance. More importantly, the question specifies the maximum possible discount and Finance confirmation makes the commitment acceptable.

**D is wrong** — EC2 Instance Savings Plans for only 30 instances leaves 20 at On-Demand pricing, which is suboptimal when all 50 are running continuously.
