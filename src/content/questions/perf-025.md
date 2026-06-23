---
id: "perf-025"
domain: "performant"
service: "Kinesis"
difficulty: "hard"
type: "single"
options:
  A: "Add more shards to double write throughput; each shard supports 1 MB/s ingest and 1,000 records/second."
  B: "Use the PutRecords API with batching to write multiple records per API call and reduce per-record overhead."
  C: "Switch to Kinesis Data Firehose to automatically scale ingest without managing shards."
  D: "Enable on-demand mode on the Kinesis stream so capacity scales automatically with traffic."
answer: ["D"]
tags: ["kinesis", "shards", "on-demand", "throughput"]
---

A company ingests clickstream events from a consumer website into Amazon Kinesis Data Streams. Traffic is highly variable — baseline is 5,000 events/second but spikes to 80,000 events/second during flash sales. The engineering team spends significant time manually resizing shard counts before anticipated events and often encounters `ProvisionedThroughputExceededException` during unexpected traffic bursts. Which solution BEST eliminates shard management overhead while handling unpredictable throughput spikes?

### Explanation

**D is correct.** Kinesis Data Streams on-demand mode automatically scales stream capacity up and down based on actual throughput without requiring manual shard management. On-demand mode can handle up to 200 MB/s write and 400 MB/s read by default, scaling further on request. It eliminates `ProvisionedThroughputExceededException` errors during unexpected spikes and removes the operational burden of resizing shard counts — directly addressing both pain points described.

**A is wrong** because manually adding shards is exactly the operational burden the team wants to eliminate. While adding shards does increase throughput, it requires proactive or reactive manual intervention. During unexpected spikes, the team would still face `ProvisionedThroughputExceededException` before shards can be added.

**B is wrong** because `PutRecords` batching reduces API call overhead and can improve efficiency (up to 500 records per call), but it does not increase the total stream capacity or eliminate the need for shard management. The throughput ceiling is still determined by the provisioned shard count.

**C is wrong** because Kinesis Data Firehose is a delivery service that loads streaming data into destinations like S3, Redshift, or OpenSearch. It is not a drop-in replacement for Kinesis Data Streams, which is used for real-time stream processing with consumer applications. Switching to Firehose would require re-architecting the consumer side.
