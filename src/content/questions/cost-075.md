---
id: "cost-075"
domain: "cost-optimized"
service: "Cost Management"
difficulty: "medium"
type: "single"
options:
  A: "AWS Compute Optimizer can generate recommendations immediately after an EC2 instance is launched"
  B: "AWS Compute Optimizer requires a minimum of 3 days of CloudWatch utilization data, with 14 days recommended for reliable recommendations"
  C: "AWS Compute Optimizer requires 30 days of data before generating any recommendations"
  D: "AWS Compute Optimizer only analyzes EC2 instances that have been purchased with Reserved Instances"
answer: ["B"]
tags: ["compute-optimizer", "cloudwatch", "right-sizing", "cost-management"]
---

A DevOps team wants to implement a process where right-sizing recommendations from AWS Compute Optimizer are automatically reviewed every two weeks and applied to non-production EC2 instances. A team member asks about the minimum data requirements before Compute Optimizer can generate reliable recommendations. Which statement about Compute Optimizer's data requirements is ACCURATE?

### Explanation

**B is correct.** AWS Compute Optimizer analyzes Amazon CloudWatch utilization metrics for EC2 instances. The service requires a minimum of 3 days of CloudWatch metric data to generate any recommendation, but AWS recommends at least 14 days of data (approximately two weeks) to produce reliable right-sizing recommendations that account for daily and weekly usage patterns. The team's two-week review cycle aligns well with the 14-day recommendation window, ensuring recommendations are based on sufficient historical data.

**A is wrong** because Compute Optimizer cannot generate recommendations immediately after launch. Newly launched instances have no historical utilization data, and a minimum of 3 days of CloudWatch metrics must be collected before any recommendation is possible. Recommendations on fresh instances would be meaningless without utilization history.

**C is wrong** because 30 days is not the requirement. The minimum is 3 days (to generate any recommendation at all) and the recommendation for reliable results is 14 days. While more data generally improves recommendation quality, Compute Optimizer does not impose a 30-day wait.

**D is wrong** because Compute Optimizer analyzes EC2 instances regardless of their purchasing model. It evaluates On-Demand, Reserved, Spot (where applicable), and instances under Savings Plans. The purchasing model does not affect whether Compute Optimizer can analyze the instance — it looks at CloudWatch utilization metrics independent of billing type.
