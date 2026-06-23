---
id: "perf-068"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Increase the provisioned write capacity units on the table"
  B: "Add a random suffix (1–N) to the partition key to distribute writes across multiple logical partitions"
  C: "Switch from provisioned capacity to On-Demand capacity mode"
  D: "Enable DynamoDB Accelerator (DAX) to cache the hot partition writes"
answer: ["B"]
tags: ["dynamodb", "hot-partition", "write-sharding", "partition-key"]
---

A social media application stores trending hashtag data in DynamoDB. A single hashtag — "#WorldCup" — receives 80% of all write traffic during a major event, causing ProvisionedThroughputExceededException errors on that partition despite having sufficient total WCU provisioned on the table. What is the MOST effective solution?

### Explanation

**B is correct.** This is a classic hot partition problem. DynamoDB distributes data across partitions based on the partition key, so a single high-traffic key creates a "hot partition" that is throttled regardless of the total table capacity. The solution is write sharding: append a random suffix (e.g., "#WorldCup_1" through "#WorldCup_10") to distribute writes evenly across multiple partitions. Reads are then performed by querying all N shards and aggregating results. This is the AWS-recommended pattern for hot partition mitigation.

**A is wrong.** Increasing total WCU does not help if all traffic concentrates on a single partition. Each partition has a maximum throughput of 3,000 RCUs and 1,000 WCUs. Provisioning more capacity only adds more partitions, but the hot key still maps to one partition.

**C is wrong.** On-Demand capacity mode does help burst traffic, but it does not solve the hot partition problem. Even with On-Demand mode, a single partition is still bounded by per-partition throughput limits. Throttling can still occur on a genuinely hot partition.

**D is wrong.** DAX is a read cache and does not help with write-heavy hot partition problems. DAX caches read results, but write operations still flow directly to DynamoDB and are still subject to per-partition write limits.
