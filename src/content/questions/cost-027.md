---
id: "cost-027"
domain: "cost-optimized"
service: "RDS"
difficulty: "easy"
type: "single"
options:
  A: "Use Multi-AZ RDS with Reserved Instances (1-year, All Upfront)."
  B: "Switch to Aurora Serverless v2 to automatically scale capacity to zero during off-hours."
  C: "Stop the RDS instance every evening and start it each morning using AWS Lambda and EventBridge Scheduler."
  D: "Migrate from RDS to DynamoDB to eliminate database licensing costs."
answer: ["C"]
tags: ["rds", "stop-start", "cost", "dev-test", "eventbridge"]
---

A company runs a development RDS MySQL instance that is used only during business hours (8 AM–6 PM) on weekdays. The instance runs 24/7 and the team wants to reduce its cost as much as possible without changing the database engine or migrating data. Which approach results in the LOWEST cost?

### Explanation

**C is correct.** RDS instances can be stopped and started, and you do not pay instance-hour charges while an RDS instance is stopped (you still pay for storage). A development instance used 10 hours/day on weekdays runs approximately 50 hours/week. By stopping the instance for the remaining ~118 hours/week, the company pays for only ~30% of the instance hours it currently pays. EventBridge Scheduler with Lambda automates the stop/start cycle with minimal operational overhead.

**A is wrong** — Reserved Instances reduce the per-hour cost by up to 42% (1-year All Upfront) but the instance still runs 24/7. You pay the Reserved Instance rate for all hours, including nights and weekends when the instance is idle. Reserved Instances cannot be paused.

**B is wrong** — Aurora Serverless v2 scales down to a minimum ACU count but does not scale to zero for standard workloads (Aurora Serverless v1 could pause to zero, but v2 has a minimum ACU > 0). Additionally, this would require migrating to Aurora, which the question prohibits. Aurora also carries a higher baseline cost than stopped RDS.

**D is wrong** — Migrating from RDS MySQL to DynamoDB is a significant re-engineering effort and changes the database engine, which the question explicitly prohibits. Not all relational workloads are compatible with DynamoDB.
