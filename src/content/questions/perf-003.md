---
id: "perf-003"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Enable DynamoDB Accelerator (DAX) to cache frequently read items."
  B: "Switch to DynamoDB on-demand capacity mode to handle unpredictable throughput."
  C: "Add a Global Secondary Index (GSI) on the attribute being queried."
  D: "Enable DynamoDB Streams to replicate the table to ElastiCache Redis."
answer: ["C"]
tags: ["dynamodb", "gsi", "query", "performance"]
---

A company uses DynamoDB to store user profiles. The primary key is `userId`. The application frequently queries profiles by `email` address, resulting in expensive full-table scans. Which change MOST efficiently addresses this performance problem?

### Explanation

**C is correct.** A Global Secondary Index (GSI) creates an alternate key structure on the table. Adding a GSI with `email` as the partition key allows the application to use the `Query` API on the GSI — returning the matching item(s) in milliseconds regardless of table size, just like a primary key lookup. GSIs replicate the necessary attributes and support their own read/write capacity.

**A is wrong** because DAX caches DynamoDB *read results* at the item level — it accelerates GetItem and Query operations. But the underlying problem is that the application is doing a full Scan instead of a Query. DAX caches scan results but doesn't fix the inefficiency of scanning millions of items for each email lookup.

**B is wrong** because on-demand capacity mode auto-scales read/write throughput but doesn't change how the data is accessed. You'd still pay for the full table scan on every email lookup — just without throttling.

**D is wrong** because DynamoDB Streams is for event-driven processing (replicate changes downstream). Syncing to ElastiCache to answer email lookups adds significant complexity and eventual-consistency challenges — a GSI is the right, native solution.
