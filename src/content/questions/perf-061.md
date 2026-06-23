---
id: "perf-061"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Create a Global Secondary Index (GSI) on the table with the same partition key as the base table but a different sort key"
  B: "Create a Local Secondary Index (LSI) on the table with a different sort key at any time after table creation"
  C: "Create a Local Secondary Index (LSI) with a different sort key, which must be defined at table creation time"
  D: "Create a Global Secondary Index (GSI) which provides strongly consistent reads on the alternate sort order"
answer: ["C"]
tags: ["dynamodb", "lsi", "index", "creation-time"]
---

A developer is building an Amazon DynamoDB table for an e-commerce application. The table uses `customerId` as the partition key and `orderId` as the sort key. After reviewing access patterns, the team realizes they also need to query orders by `customerId` sorted by `orderDate`. They want to use the same partition key and avoid cross-partition queries. Which index option is correct?

### Explanation

**C is correct.** A Local Secondary Index (LSI) allows an alternate sort key while keeping the same partition key as the base table — exactly what is needed to query by `customerId` with results sorted by `orderDate`. The critical constraint is that LSIs must be defined at table creation time. They cannot be added to an existing table. LSIs also share the 10 GB storage limit per partition key value with the base table.

**A is wrong** because a GSI with the same partition key and a different sort key would work functionally but is not the optimal answer. More importantly, the question asks about the correct option and GSI reads are eventually consistent, whereas LSI reads can be strongly consistent if requested. LSI is the purpose-built solution for same-partition-key alternate sort patterns.

**B is wrong** because it incorrectly states that an LSI can be created at any time after table creation. This is factually incorrect — LSIs can only be created when the table is first created. This is the most commonly tested fact about LSIs versus GSIs.

**D is wrong** because GSIs do not support strongly consistent reads. All GSI reads are eventually consistent. If you need strongly consistent reads on an alternate access pattern, LSI is required (since LSIs read from the same partition as the base table).
