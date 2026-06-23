---
id: "perf-071"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "DAX returns stale cached data and does not support strongly consistent reads from DynamoDB"
  B: "DAX automatically upgrades eventually consistent reads to strongly consistent reads"
  C: "DAX performs strongly consistent reads by bypassing the cache and querying DynamoDB directly"
  D: "DAX supports strongly consistent reads by maintaining a write-through cache that is always synchronized"
answer: ["A"]
tags: ["dynamodb", "dax", "strongly-consistent", "consistency"]
---

A financial application uses DynamoDB Accelerator (DAX) to cache account balance reads. The team discovers that immediately after a balance update, some reads return outdated values. An architect explains this is a fundamental DAX limitation. Which statement BEST describes why this occurs?

### Explanation

**A is correct.** DAX is an eventually consistent read cache. When a strongly consistent read is requested through DAX, DAX does NOT forward the request to DynamoDB — it returns the cached value, which may be stale. This is a critical limitation: applications that require strongly consistent reads (such as financial systems that need the absolute latest value) should bypass DAX and query DynamoDB directly. DAX is only appropriate for use cases that can tolerate eventual consistency.

**B is wrong.** DAX does not upgrade reads to strong consistency. In fact, the opposite is true — DAX downgrades effective consistency because it may serve cached (stale) data even for reads that specified strong consistency at the DynamoDB level.

**C is wrong.** DAX does not bypass the cache for strongly consistent reads. If you want to perform strongly consistent reads, you must use the DynamoDB client directly and not route requests through the DAX endpoint.

**D is wrong.** DAX uses a write-through cache for item-level cache updates (when items are written via DAX), but this does not guarantee that the cache is always perfectly synchronized with DynamoDB, especially for reads that occur between a write propagating and the cache being updated.
