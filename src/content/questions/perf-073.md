---
id: "perf-073"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "Create separate DynamoDB tables in each region and use custom replication logic with Lambda"
  B: "Deploy DynamoDB in a single region and use CloudFront to cache reads globally"
  C: "Use Amazon RDS Multi-AZ across regions for active-active write capability"
  D: "Enable DynamoDB Global Tables to replicate the table across all required regions"
answer: ["D"]
tags: ["dynamodb", "global-tables", "multi-region", "active-active"]
---

A gaming company serves players in North America, Europe, and Asia. They need a NoSQL database where players in any region can write their game state with low latency, and the data must be automatically synchronized across all regions within seconds. Which solution meets these requirements with the LEAST operational complexity?

### Explanation

**D is correct.** DynamoDB Global Tables provides fully managed, multi-region, multi-active (active-active) replication. Any region can accept reads and writes, and changes are automatically replicated to all other replica regions, typically within one second. Global Tables handles conflict resolution (last-writer-wins based on timestamps) and eliminates the need to build custom replication logic. This is exactly the AWS-managed solution for global active-active workloads.

**A is wrong.** Building custom replication with Lambda would require handling conflict resolution, ordering, retries, and failure scenarios. This is highly complex and error-prone. It also introduces significant operational overhead compared to the managed Global Tables solution.

**B is wrong.** CloudFront caches only read traffic and cannot help with writes. Players needing to write game state from Asia would still be routed to a single-region DynamoDB endpoint, introducing high latency. This does not achieve the active-active write requirement.

**C is wrong.** Amazon RDS Multi-AZ provides high availability within a single region with automatic failover to a standby — it is not a multi-region active-active solution. RDS also requires schema design with SQL, which may not be appropriate for the flexible NoSQL access patterns described.
