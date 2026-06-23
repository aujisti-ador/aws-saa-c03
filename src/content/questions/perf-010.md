---
id: "perf-010"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "Switch to DynamoDB on-demand capacity mode."
  B: "Use write sharding by adding a random suffix to the partition key."
  C: "Increase the provisioned WCU on the table."
  D: "Enable DynamoDB Auto Scaling."
answer: ["B"]
tags: ["dynamodb", "hot-key", "write-sharding", "performance"]
---

A DynamoDB table uses `date` as the partition key. During peak hours, all writes target today's date, causing a hot partition and throttling. The data model cannot be changed. Which technique BEST resolves this without changing the partition key schema entirely?

### Explanation

**B is correct.** Write sharding appends a random suffix (e.g., `2024-01-15#1`, `2024-01-15#2`, ..., `2024-01-15#N`) to the partition key, distributing writes across N partitions instead of one. This eliminates the hot partition. Reads require querying all N shards and aggregating, but writes are evenly distributed.

**A is wrong** — on-demand mode handles unpredictable total throughput but doesn't fix hot partitions. A single partition still has throughput limits (1,000 WCU) regardless of capacity mode.

**C is wrong** — increasing provisioned WCU adds capacity to the table overall but doesn't redistribute it to the hot partition. DynamoDB allocates throughput per partition.

**D is wrong** — Auto Scaling adjusts table-level capacity based on utilization but doesn't fix the fundamental hot-key problem.
