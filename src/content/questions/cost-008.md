---
id: "cost-008"
domain: "cost-optimized"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "Use a mixed-instance Auto Scaling group with On-Demand base + Spot percentage."
  B: "Use only Spot Instances for the entire fleet."
  C: "Use Reserved Instances for the entire fleet."
  D: "Use On-Demand Instances with scheduled scaling."
answer: ["A"]
tags: ["ec2", "spot", "on-demand", "asg", "cost"]
---

A company's web application must maintain a minimum of 4 instances for reliability but can scale to 20 during peak hours. The application is fault-tolerant and can handle instance interruptions. Which purchasing strategy MINIMIZES cost while maintaining the reliability baseline?

### Explanation

**A is correct.** A mixed-instance ASG lets you define a base capacity of On-Demand instances (e.g., 4 for the reliability baseline) and fill additional capacity with Spot Instances (up to 90% cheaper). During scale-out, the ASG adds Spot Instances across multiple instance types and AZs for maximum availability. If Spot is interrupted, the base On-Demand fleet keeps the application running.

**B is wrong** — using only Spot risks losing ALL instances during a Spot market price spike. No minimum reliability baseline would be maintained.

**C is wrong** — Reserved Instances for the full 20 instances wastes money during off-peak when only 4 are needed. RIs also don't provide scaling — you'd pay for 20 regardless of utilization.

**D is wrong** — On-Demand for all 20 instances during peak is the most expensive option. No Spot savings.
