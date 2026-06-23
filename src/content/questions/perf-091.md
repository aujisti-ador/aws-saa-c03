---
id: "perf-091"
domain: "performant"
service: "Kinesis"
difficulty: "medium"
type: "single"
options:
  A: "The stream has too many shards causing record distribution imbalance; merge shards to consolidate throughput"
  B: "The producers are sending records faster than configured throughput; increase PutRecords batch size"
  C: "The Kinesis Data Streams retention period has expired; increase retention to 7 days"
  D: "Consumers are falling behind producers; GetRecords.IteratorAgeMilliseconds is rising — add more shards or consumers"
answer: ["D"]
tags: ["kinesis", "iterator-age", "consumer-lag", "scaling", "monitoring"]
---

An operations team monitoring a Kinesis Data Stream notices that the GetRecords.IteratorAgeMilliseconds metric in CloudWatch has been steadily increasing over the past hour, now reaching 45 minutes. The producer throughput is stable. What does this metric indicate, and what corrective action should be taken?

### Explanation

**D is correct.** GetRecords.IteratorAgeMilliseconds measures the age of the last record retrieved by a consumer — specifically, the difference between the current time and when the record was written to the shard. A rising IteratorAge means consumers are processing records more slowly than producers write them, causing an ever-growing backlog. The correct remediation is to increase consumer throughput: add more shards (via resharding/splitting) to parallelize consumption, or add more consumer instances to process existing shards faster. Enhanced Fan-Out can also help if read bandwidth is the bottleneck.

**A is wrong.** Merging shards reduces the total read and write capacity of the stream. If consumers are already falling behind, reducing shard count would make the situation worse by concentrating more data onto fewer shards, further overwhelming consumers. Merging is done to reduce cost when a stream is over-provisioned.

**B is wrong.** The scenario states producer throughput is stable. Additionally, IteratorAge is a consumer-side metric — it measures how far behind consumers are relative to the write position, not producer behavior. Increasing PutRecords batch size affects producer efficiency, not consumer lag.

**C is wrong.** The retention period controls how long records remain available in the stream (default 24 hours, max 365 days). An expiring retention period would cause records to become unavailable — it would not cause IteratorAge to rise. IteratorAge rising means consumers are getting increasingly behind, not that data is expiring.
