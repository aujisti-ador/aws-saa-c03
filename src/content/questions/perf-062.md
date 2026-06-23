---
id: "perf-062"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Enable DynamoDB Accelerator (DAX) to cache write results and reduce write latency to microseconds"
  B: "Enable DynamoDB Global Tables to distribute writes across multiple AWS Regions"
  C: "Switch to on-demand capacity mode and enable DynamoDB Streams for write tracking"
  D: "Enable DynamoDB Streams and use it as a trigger for downstream read caching, but note that DAX does not accelerate writes"
answer: ["D"]
tags: ["dynamodb", "dax", "write-heavy", "caching"]
---

A gaming company stores player state in Amazon DynamoDB. The workload is extremely write-heavy — players update their game state every few seconds, resulting in millions of writes per hour. An engineer proposes adding DynamoDB Accelerator (DAX) to reduce database load. Which statement about this proposal is accurate?

### Explanation

**D is correct.** DAX is an in-memory read cache specifically designed to accelerate read operations — it reduces read latency from milliseconds to microseconds for eventually consistent reads. However, DAX does NOT accelerate writes. All writes go directly through DAX to DynamoDB, and DAX does not buffer or batch writes. For a write-heavy workload, DAX provides no write throughput improvement and adds cost and complexity without addressing the core problem.

**A is wrong** because DAX does not cache write results or reduce write latency. Writes pass through DAX to DynamoDB unchanged. The microsecond latency claim for DAX applies only to cached reads, not writes.

**B is wrong** because Global Tables replicate data across multiple AWS Regions for global availability and disaster recovery — they do not increase write throughput within a single region. Each region in a Global Table accepts writes, but this is for geographic distribution, not a write scaling mechanism for a single-region workload.

**C is wrong** because switching to on-demand mode helps handle unpredictable traffic spikes automatically, which may be valuable, but the proposal in the question is about DAX. DynamoDB Streams is a change-capture mechanism for downstream processing, not a write optimization tool. Neither addresses the engineer's DAX proposal accurately.
