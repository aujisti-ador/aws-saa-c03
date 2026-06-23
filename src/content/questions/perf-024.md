---
id: "perf-024"
domain: "performant"
service: "Kinesis"
difficulty: "medium"
type: "single"
options:
  A: "Increase the number of shards in the stream to add more read throughput per shard."
  B: "Enable Kinesis Data Streams Enhanced Fan-Out for each consumer application."
  C: "Switch all consumers to use the GetRecords API with a 5-second polling interval."
  D: "Enable server-side encryption and compress records before publishing to reduce record size."
answer: ["B"]
tags: ["kinesis", "enhanced-fan-out", "consumer-throughput"]
---

A data engineering team operates an Amazon Kinesis Data Streams pipeline with four independent consumer applications — analytics, fraud detection, archival, and alerting — all reading from the same stream. Each consumer is experiencing high `IteratorAge` values, indicating that consumers are falling behind producers. The stream currently has adequate shards for the write throughput. Which change MOST effectively reduces IteratorAge across all four consumers?

### Explanation

**B is correct.** Enhanced Fan-Out (EFO) gives each registered consumer a dedicated 2 MB/s per-shard read throughput, delivered via a push-based HTTP/2 subscription rather than polling. Without EFO, all consumers share a 2 MB/s per-shard read quota using the `GetRecords` API. With four consumers competing for that shared 2 MB/s, each effectively gets only 500 KB/s per shard — causing lag. Registering all four consumers with EFO grants each the full 2 MB/s, directly reducing IteratorAge.

**A is wrong** because adding shards increases write capacity (1 MB/s write, 2 MB/s read per shard), but the problem states that write throughput is adequate. Adding shards does not increase the read quota *per consumer* — all consumers still share the 2 MB/s per-shard limit unless EFO is used.

**C is wrong** because reducing the polling interval from the default increases API call frequency but does not raise the 2 MB/s per-shard aggregate read limit shared by all consumers. Polling more often cannot exceed the shared throughput cap and may simply return empty records.

**D is wrong** because encryption is a security measure and record compression reduces storage and write costs, but neither increases the read throughput available to consumers. IteratorAge is a consumer throughput problem, not a storage or write problem.
