---
id: "cost-039"
domain: "cost-optimized"
service: "Kinesis"
difficulty: "hard"
type: "single"
options:
  A: "Amazon Kinesis Data Streams — real-time streaming with custom retention (1–365 days), multiple independent consumers, sub-second latency, manual shard management, and consumers pull records using GetRecords or Enhanced Fan-Out."
  B: "Amazon Kinesis Data Firehose — fully managed delivery service that buffers incoming records and delivers them to S3, Redshift, OpenSearch, or Splunk in micro-batches with configurable buffer size (1–128 MB) and buffer interval (60–900 seconds). No consumer management required."
  C: "Amazon SQS Standard Queue — reliable message queuing with at-least-once delivery, maximum message retention of 14 days, and up to 256 KB per message. Consumers poll the queue and delete messages after processing."
  D: "Amazon MSK (Managed Streaming for Apache Kafka) — fully managed Kafka service with durable log storage, consumer groups, and topic partitioning. Best for teams with existing Kafka expertise and complex consumer topologies."
answer: ["B"]
tags: ["kinesis-firehose", "kinesis-data-streams", "s3", "delivery", "buffering", "cost"]
---

A company collects IoT sensor readings from 10,000 devices. Each device sends one record per minute (approximately 170 records/second total). The data must be durably stored in Amazon S3 in JSON format for long-term analytics using Amazon Athena. No real-time processing is required — analysts query the previous day's data each morning. The team wants the lowest-cost, lowest-operational-overhead solution to ingest and deliver the data to S3. Which service BEST fits this use case?

### Explanation

**B is correct.** Amazon Kinesis Data Firehose is designed for exactly this pattern: reliable, buffered delivery of streaming data to S3 (and other destinations) without managing consumers, shards, or scaling. At 170 records/second with no real-time processing requirement, Firehose buffers incoming records until either the buffer size limit or buffer interval is reached, then delivers a consolidated file to S3. Firehose supports JSON to Parquet/ORC format conversion (using a Glue schema), which optimizes the data for Athena queries. There are no shards to manage, no consumers to write, and pricing is based on GB ingested — the simplest and most cost-effective option for batch-delivery-to-S3 use cases.

**A is wrong** because Kinesis Data Streams is designed for real-time processing scenarios where multiple independent consumers process records with sub-second latency. It requires manual shard management (and shard costs even when idle), and consumers must be written to read, process, and checkpoint records. For a use case with no real-time processing requirement and data only queried the next morning, Kinesis Data Streams adds shard management overhead and cost with no benefit over Firehose.

**C is wrong** because SQS is a message queue, not a streaming ingestion service. SQS messages have a maximum size of 256 KB and a retention period of up to 14 days, but SQS does not deliver messages to S3 — a consumer application must poll SQS, receive messages, and write them to S3. This requires building and operating a consumer application. Additionally, SQS standard queues can deliver messages out of order and do not provide streaming analytics integration.

**D is wrong** because Amazon MSK is appropriate for teams with existing Apache Kafka workloads, complex consumer topologies (multiple consumer groups with different offsets), or requirements for Kafka-specific features (compacted topics, transaction support). For a simple IoT-to-S3 ingestion pipeline, MSK introduces significant operational complexity (broker management, ZooKeeper/Raft, topic configuration) and is more expensive than Firehose. MSK also requires consumers to be written to read from Kafka topics and deliver to S3.

### Key Facts

- Kinesis Firehose: managed delivery, no consumer code, buffer then deliver. Cannot do real-time processing.
- Kinesis Data Streams: real-time, multiple consumers, manual shard scaling, consumers must pull records.
- Firehose can convert JSON to Parquet/ORC using Glue Data Catalog for Athena optimization.
- Firehose buffer: 60–900 second interval OR 1–128 MB size, whichever is reached first.
