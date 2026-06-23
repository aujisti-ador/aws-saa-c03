---
id: "cost-028"
domain: "cost-optimized"
service: "RDS"
difficulty: "hard"
type: "single"
options:
  A: "Deploy RDS PostgreSQL with Multi-AZ and purchase 1-year Reserved Instances for the primary and standby."
  B: "Deploy Aurora Serverless v2 with a minimum ACU of 0.5 and a maximum ACU sized for peak load."
  C: "Deploy Aurora Provisioned with Reserved Instances and use Aurora Auto Scaling for read replicas."
  D: "Deploy RDS PostgreSQL Single-AZ with On-Demand pricing and scale up the instance manually during peaks."
answer: ["B"]
tags: ["aurora-serverless", "rds", "variable-workload", "cost", "auto-scaling"]
---

A startup's SaaS application has highly unpredictable database load: nearly idle for 16 hours/day during off-peak periods, with 30-minute burst peaks of up to 10x the baseline several times per day at unpredictable times. The database must remain available 24/7. Which database deployment is MOST cost-effective?

### Explanation

**B is correct.** Aurora Serverless v2 adjusts capacity in fine-grained ACU (Aurora Capacity Unit) increments within seconds to match actual workload, scaling up instantly for unpredictable bursts and scaling back down to the minimum ACU during idle periods. You pay only for the ACUs consumed per second rather than for provisioned capacity. For a workload that is idle most of the day with unpredictable spikes, this pay-per-use model is significantly cheaper than provisioning for peak capacity and paying for idle time.

**A is wrong** — RDS Multi-AZ with Reserved Instances is best for predictable, stable workloads. Reserved Instances are billed for their committed capacity 24/7 regardless of actual database load. For a workload idle 16 hours/day, a large portion of the Reserved Instance commitment is wasted during idle periods.

**C is wrong** — Aurora Provisioned with Reserved Instances has the same problem as option A: you provision and commit to a fixed capacity. Read replica Auto Scaling helps with read scaling but does not address the writer's idle capacity cost. Provisioned capacity is wasteful for highly variable, unpredictable workloads.

**D is wrong** — RDS Single-AZ eliminates the Multi-AZ standby cost but removes high availability—a requirement in the question. Manual scaling during peaks is operationally burdensome and reactive, meaning the database suffers degraded performance until an operator scales it up.
