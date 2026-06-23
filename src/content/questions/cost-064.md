---
id: "cost-064"
domain: "cost-optimized"
service: "Aurora"
difficulty: "hard"
type: "single"
options:
  A: "Use Amazon Aurora Provisioned with a db.r6g.large instance and Auto Scaling for read replicas"
  B: "Use Amazon Aurora Serverless v2 with a minimum capacity of 0.5 ACUs to reduce cost during idle periods"
  C: "Use Amazon RDS for MySQL with Reserved Instances for a 3-year term"
  D: "Use Amazon DynamoDB with on-demand capacity mode to handle unpredictable traffic"
answer: ["B"]
tags: ["aurora-serverless", "aurora", "cost-optimization", "variable-workload"]
---

A startup is developing a SaaS application with a relational database backend. During business hours the application is moderately loaded, but at nights and weekends traffic drops near zero for several hours. The team cannot predict when growth will require more capacity. The startup wants to minimize database costs during idle periods while scaling quickly when needed, without managing instance size changes. Which database solution is MOST cost-effective for this workload profile?

### Explanation

**B is correct.** Amazon Aurora Serverless v2 scales database capacity in fine-grained increments of 0.5 ACUs (Aurora Capacity Units), responding to application demand within milliseconds. Setting a minimum of 0.5 ACUs means the database consumes minimal resources (and cost) during idle off-hours rather than running a full provisioned instance continuously. Aurora Serverless v2 is billed per ACU-hour, so idle periods cost nearly nothing compared to a provisioned instance running 24/7. It also scales instantly to handle sudden demand spikes without manual intervention.

**A is wrong** because Aurora Provisioned runs a minimum of one always-on instance at the provisioned size, incurring full hourly costs even when traffic is near zero. A db.r6g.large costs approximately $0.26/hour ($188/month) regardless of utilization. This is wasteful for a workload with extended near-zero traffic periods.

**C is wrong** because RDS Reserved Instances are optimized for steady-state workloads running continuously at the reserved capacity level. A 3-year term commitment on an instance that sits nearly idle nights and weekends wastes the reserved capacity and locked-in cost. RIs do not reduce cost during idle periods — you pay the reserved rate regardless of utilization.

**D is wrong** because DynamoDB is a NoSQL key-value and document store. Migrating a relational SaaS database to DynamoDB requires significant schema redesign and application changes. The question asks for a relational database solution, and DynamoDB does not support SQL, JOINs, or ACID transactions across arbitrary tables in the same way relational databases do.
