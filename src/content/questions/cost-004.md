---
id: "cost-004"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "On-Demand Instances — pay as you go with no commitment."
  B: "1-year Reserved Instances with All Upfront payment."
  C: "3-year Reserved Instances with All Upfront payment."
  D: "Compute Savings Plans for 1 year."
answer: ["C"]
tags: ["ec2", "reserved-instances", "savings-plans", "cost"]
---

A company runs a mission-critical database on a specific EC2 instance type in us-east-1. The database will run 24/7 for at least the next three years and must use the same instance family. The company wants to maximize cost savings. Which purchasing option provides the MAXIMUM discount?

### Explanation

**C is correct.** 3-year Reserved Instances with All Upfront payment provide the **maximum possible discount** — up to 72% off On-Demand pricing. Since the workload is committed to a specific instance type and region, and is running 24/7, a 3-year RI with full upfront payment is the most cost-effective option.

**A is wrong** because On-Demand has no discount. It's appropriate for unpredictable, short-term workloads.

**B is wrong** because a 1-year RI with All Upfront provides ~40% savings — better than On-Demand, but significantly less than the 3-year option when the company knows the workload will run for 3+ years.

**D is wrong** because Compute Savings Plans (1-year) provide ~66% savings and offer flexibility across instance families, sizes, and regions — but the maximum discount (72%) comes from 3-year RIs when you're committed to a specific instance type. Since this company IS committed to the same instance family, the 3-year RI wins on pure cost.
