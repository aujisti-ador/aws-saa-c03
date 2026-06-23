---
id: "perf-027"
domain: "performant"
service: "Aurora"
difficulty: "hard"
type: "single"
options:
  A: "Migrate to Aurora Serverless v1, which automatically pauses during idle periods and resumes instantly on the first query."
  B: "Use Aurora Parallel Query to offload analytical queries to the storage layer, reducing the load on the primary instance."
  C: "Provision a large Aurora instance class and use reserved instances to offset the cost of keeping compute running."
  D: "Migrate to Aurora Serverless v2, which scales in fine-grained increments down to 0.5 ACUs and responds instantly to traffic changes."
answer: ["D"]
tags: ["aurora", "serverless-v2", "auto-scaling", "variable-workload"]
---

A startup runs a customer-facing application on Amazon Aurora PostgreSQL. Traffic is extremely unpredictable: the application sits idle for hours during off-peak times, then suddenly receives hundreds of concurrent connections during marketing campaigns. The team requires near-instant response to traffic bursts (no multi-second warm-up delays) and wants to minimize costs during idle periods. Which Aurora capacity option BEST meets both requirements?

### Explanation

**D is correct.** Aurora Serverless v2 scales database capacity in fine-grained increments (as small as 0.5 Aurora Capacity Units, or ACUs) within seconds, responding to traffic changes without the pause-and-resume model. It handles instant traffic bursts with no cold-start delay because it never fully shuts down — it simply holds minimum capacity. It is cost-effective at low traffic because 0.5 ACUs is a fraction of the cost of the smallest provisioned instance, and it integrates with all Aurora features including read replicas, Global Database, and Multi-AZ.

**A is wrong** because Aurora Serverless v1 does pause to zero during extended idle periods, which saves cost but incurs a 20–30 second cold start when the first connection arrives after a pause. For a customer-facing application that requires near-instant response, the cold-start latency is unacceptable. Serverless v1 is deprecated in favor of v2 for most use cases.

**B is wrong** because Aurora Parallel Query accelerates analytical queries by pushing processing down to the distributed storage layer, reducing CPU load on the primary instance. It does not address capacity scaling for variable OLTP workloads or eliminate costs during idle periods.

**C is wrong** because provisioning a large instance and buying reserved capacity addresses cost predictability but not variability. A large instance runs at full cost during idle hours, which directly contradicts the cost-minimization requirement. Reserved instances further lock in that cost.
