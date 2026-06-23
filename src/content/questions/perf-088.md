---
id: "perf-088"
domain: "performant"
service: "Kinesis"
difficulty: "hard"
type: "single"
options:
  A: "Standard consumer (GetRecords API) with polling, shared across all consumers"
  B: "Kinesis Firehose delivery stream reading from the Kinesis Data Stream"
  C: "Multiple Lambda functions each polling the same Kinesis shard with GetRecords"
  D: "Enhanced Fan-Out consumer with dedicated 2 MB/s throughput per consumer per shard"
answer: ["D"]
tags: ["kinesis", "enhanced-fan-out", "consumer", "throughput"]
---

A streaming analytics platform has five independent consumer applications, each reading from the same Kinesis Data Stream. Teams report that consumers are experiencing high propagation delays because they are all sharing the shard read throughput. A senior architect recommends a change that gives each consumer its own dedicated read bandwidth. What should be configured?

### Explanation

**D is correct.** Kinesis Data Streams Enhanced Fan-Out provides each registered consumer with a dedicated 2 MB/s per shard read throughput using a push model (SubscribeToShard API with HTTP/2). Unlike standard consumers that share the 2 MB/s per-shard read limit among all consumers, Enhanced Fan-Out delivers an independent 2 MB/s stream to each registered consumer. With 5 consumers, Enhanced Fan-Out effectively multiplies total read throughput by 5 (5 x 2 MB/s = 10 MB/s per shard), eliminating read contention between consumers.

**A is wrong.** Standard consumers use the GetRecords API (pull model) and share the 2 MB/s per-shard read quota. With 5 consumers sharing 2 MB/s, each effectively gets only 400 KB/s. This is precisely the cause of the propagation delay described in the scenario. Standard consumers are appropriate only when read throughput is not a bottleneck.

**B is wrong.** Kinesis Firehose is a delivery service that loads streaming data to destinations like S3, Redshift, or OpenSearch. It is not a solution for giving independent consumer applications dedicated read throughput. Firehose is one consumer — it cannot serve five independent analytics applications.

**C is wrong.** Multiple Lambda functions using GetRecords on the same shard still share the shard's 2 MB/s read limit. Concurrent standard polling does not increase per-consumer throughput — it further divides the shared quota, worsening the propagation delay.
