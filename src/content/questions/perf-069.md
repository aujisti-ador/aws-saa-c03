---
id: "perf-069"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "Local Secondary Index (LSI) only — it can be added at any time"
  B: "Both LSI and GSI can be added after table creation"
  C: "Neither LSI nor GSI can be added after table creation"
  D: "Global Secondary Index (GSI) only — it can be created on an existing table at any time"
answer: ["D"]
tags: ["dynamodb", "gsi", "lsi", "index"]
---

A development team created a DynamoDB table three months ago without any secondary indexes. They now need to add a new access pattern that queries items using an attribute that is not part of the current primary key. Which type of secondary index can be added to this existing table?

### Explanation

**D is correct.** A Global Secondary Index (GSI) can be created on an existing DynamoDB table at any time. A GSI can use any table attributes as its partition key and sort key, completely independent of the base table's primary key. GSIs have their own provisioned throughput (or share On-Demand capacity) and are eventually consistent with the base table. This makes GSIs the go-to solution for adding new access patterns post-creation.

**A is wrong.** A Local Secondary Index (LSI) must be created at the same time as the table — it cannot be added afterward. An LSI shares the base table's partition key but uses a different sort key. Once a table is created without an LSI, it is permanently impossible to add one without recreating the table.

**B is wrong.** As explained, LSIs cannot be added after table creation. Only GSIs support post-creation addition. This statement is factually incorrect.

**C is wrong.** GSIs can indeed be added after table creation. This makes GSIs the preferred choice for adding new access patterns to an existing table without downtime or data migration.
