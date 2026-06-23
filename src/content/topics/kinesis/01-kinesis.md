---
title: "Kinesis & Streaming"
order: 0
topicTitle: "Amazon Kinesis & Streaming"
topicDomain: "performant"
topicService: "Kinesis"
topicOrder: 17
topicSummary: "Kinesis Data Streams, Firehose, Data Analytics — real-time data streaming and processing patterns."
topicTags: ["kinesis", "streaming", "real-time", "shards", "firehose", "data-analytics"]
---

## Amazon Kinesis & Streaming — Comprehensive Study Notes

Amazon Kinesis is a family of services for real-time data streaming at scale. The four main services are: **Kinesis Data Streams** (KDS — ingestion and processing), **Kinesis Data Firehose** (KDF — managed delivery), **Kinesis Data Analytics** (KDA — real-time analytics), and **Kinesis Video Streams** (video ingestion — rarely tested on SAA-C03).

---

## Service Overview Table

| Feature | Kinesis Data Streams | Kinesis Data Firehose | Kinesis Data Analytics |
|---|---|---|---|
| Management | Manual (you manage shards) | Fully managed (auto-scale) | Fully managed |
| Latency | Real-time (~70ms–200ms) | Near-real-time (60s minimum buffer) | Real-time (streaming) |
| Retention | 24 hours to 365 days | No retention — delivery pipeline only | No retention |
| Replay | Yes — re-read from beginning of retention window | No | No |
| Consumer model | Pull (standard) or push (enhanced fan-out) | Push to destinations automatically | Continuous processing |
| Scaling | Manual (split/merge shards) or On-Demand | Automatic | Automatic |
| Destinations | Custom consumers (EC2, Lambda, KCL app) | S3, Redshift, OpenSearch, HTTP, Splunk | KDS, Firehose, Lambda |
| Use case | Real-time analytics, event sourcing, log ingestion | ETL delivery to storage/analytics | SQL or Flink on streaming data |

---

## Kinesis Data Streams (KDS) — Deep Dive

### Shard — The Unit of Capacity

| Shard Capacity | Value |
|---|---|
| Write throughput per shard | 1 MB/second OR 1,000 records/second (whichever is hit first) |
| Read throughput per shard (standard) | 2 MB/second shared across ALL consumers |
| Read throughput per shard (enhanced fan-out) | 2 MB/second PER consumer — dedicated |
| Maximum record size | 1 MB |
| Maximum record data blob | 1 MB |

**Total stream capacity** = number of shards × per-shard limits.
- 10 shards = 10 MB/s write, 20 MB/s read (standard)

### Record Structure

| Field | Details |
|---|---|
| Partition key | Determines which shard the record goes to (hashed to shard) |
| Sequence number | Unique ID assigned by KDS upon ingestion; ordered within shard |
| Data blob | Up to 1 MB of arbitrary data (base64-encoded) |

**Partition key strategy:** Hot partition = one key gets all traffic → one shard overwhelmed → ProvisionedThroughputExceededException. Use high-cardinality partition keys (user IDs, UUIDs, not "type=A").

### Data Retention

| Setting | Value |
|---|---|
| Default retention | 24 hours |
| Minimum retention | 24 hours |
| Maximum retention | 365 days |
| Extended retention (7-365 days) | Available, additional cost |

**Replay:** Consumers can re-read data from any point within the retention window. Unlike SQS (messages deleted after consumption), KDS data persists until retention expires.

### Ordering Guarantee

- Records with the **same partition key** go to the **same shard**.
- Within a shard, records are **strictly ordered** by sequence number.
- Across shards, **no ordering guarantee**.
- Consumer application must design accordingly.

### Capacity Modes

| Mode | Scaling | Cost Model | Use When |
|---|---|---|---|
| Provisioned | Manual shard split/merge | Per shard per hour | Predictable, steady traffic; cost-sensitive |
| On-Demand | Automatic — scales with traffic | Per GB ingested + consumed | Unpredictable traffic; new streams |

**On-Demand defaults:**
- Default capacity: 4 MB/s write, 8 MB/s read per stream (not per shard — abstracted)
- Scales automatically based on observed throughput over last 30 days
- More expensive than provisioned at steady high load

### Shard Management (Provisioned Mode)

| Operation | Description | Effect |
|---|---|---|
| Split shard | One shard → two shards | Doubles read and write capacity of that shard range |
| Merge shards | Two adjacent shards → one shard | Halves combined capacity |
| Adjacent shards | Must merge shards with contiguous hash key ranges | Cannot merge non-adjacent shards |
| Resharding | Process of splitting or merging | Data in parent shard still readable until consumers catch up |

**Shard count increase:** For write bottleneck — split shards containing hot partitions. For read bottleneck — add more consumer instances OR use Enhanced Fan-Out.

---

## KDS Consumer Types

### Standard Consumer (Polling)

| Feature | Value |
|---|---|
| Throughput | 2 MB/s shared across ALL consumers on same shard |
| Protocol | HTTP polling (GetRecords API) |
| Latency | ~200ms |
| Cost | Lower — no fan-out charges |
| Rate limit | GetRecords: 5 calls/second per shard |

**Problem with standard:** If you have 5 consumers all reading from 1 shard, they share 2 MB/s = 400 KB/s each. Adding consumers degrades each consumer's throughput.

### Enhanced Fan-Out Consumer

| Feature | Value |
|---|---|
| Throughput | 2 MB/s PER consumer (dedicated, not shared) |
| Protocol | HTTP/2 server-push (SubscribeToShard) |
| Latency | ~70ms (lower than standard) |
| Cost | Higher — per shard per consumer per hour charge |
| Limit | 20 registered consumers per stream |

**When to use Enhanced Fan-Out:** Multiple independent consumer applications that each need full 2 MB/s throughput. Reduces IteratorAge.

### Lambda as Consumer (Event Source Mapping)

| Setting | Details |
|---|---|
| Trigger | Lambda automatically polls KDS shards |
| Batch size | 1 to 10,000 records |
| Batch window | 0 to 300 seconds (accumulate records) |
| Parallelism | Up to 10 batches per shard concurrently (parallelization factor) |
| Error handling | Retry until success or record expires, OR configure bisect-on-error, dest on failure |
| Ordering | Preserved within shard — Lambda invocations for a shard are sequential by default |

**Parallelization factor:** Process multiple batches from the same shard in parallel. Default=1 (sequential). Up to 10 parallel invocations per shard. Increases throughput but may affect ordering guarantees.

---

## IteratorAge — Key Monitoring Metric

| Metric | Description | Action |
|---|---|---|
| GetRecords.IteratorAgeMilliseconds | Age of last record retrieved; measures consumer lag | High = consumer not keeping up |
| Ideal | < a few seconds | Consumer processes in near-real-time |
| High (minutes/hours) | Consumer lagging behind producers | Add more shards OR switch to Enhanced Fan-Out OR scale consumer fleet |

**IteratorAge = 0:** Consumer is caught up to the latest data.
**IteratorAge = high:** Backlog is growing; risk of data expiring before consumption.

---

## Kinesis Producer Library (KPL)

| Feature | Details |
|---|---|
| Purpose | Optimize writes to KDS; maximize throughput |
| Batching | Groups multiple records into one PutRecords API call |
| Aggregation | Combines multiple small records into one 1 MB Kinesis record |
| Compression | Optional compression before sending |
| Retry | Automatic retry with exponential backoff |
| RecordMaxBufferedTime | Max time to buffer records before sending (default 100ms) — adds latency |
| Use when | High throughput, cost reduction, latency > 1 second is acceptable |
| Avoid when | Low-latency requirements (IoT sensors, real-time alerting) |

---

## Kinesis Client Library (KCL)

| Feature | Details |
|---|---|
| Purpose | Manage shard consumption for distributed consumer applications |
| Checkpointing | Records reading progress in **DynamoDB** (1 row per shard per KCL app) |
| Shard assignment | Automatically distributes shards across KCL worker instances |
| Resharding | Automatically redistributes shards when stream is scaled |
| Supported | Java, Python, Ruby, .NET, Node.js |
| Requirements | IAM permissions for KDS + DynamoDB (for checkpointing) |

**KCL DynamoDB table:** Each KCL application creates one DynamoDB table. Table stores shard leases and checkpoint positions. If DynamoDB is throttled → KCL workers slow down.

---

## Kinesis Data Firehose (KDF) — Deep Dive

### What Firehose Is

Firehose is a **fully managed, near-real-time delivery service**. No shards to manage. No consumers to write. You configure a source and destination; Firehose handles everything else.

**Key distinction:** Firehose is a delivery pipeline, NOT a streaming platform. It cannot serve multiple independent consumers from the same data. No replay. No long-term retention.

### Sources

| Source | Notes |
|---|---|
| Direct PUT | Applications write directly to Firehose using SDK |
| Kinesis Data Streams | Firehose reads from KDS and delivers to destinations |
| Amazon MSK (Managed Streaming for Kafka) | Firehose reads from MSK |
| CloudWatch Logs | Subscription filter → Firehose |
| AWS IoT | IoT rules → Firehose |
| Kinesis Agent | On EC2, forwards log files to Firehose |

### Destinations

| Destination | Notes |
|---|---|
| Amazon S3 | Primary destination; supports prefix/partitioning by date/time |
| Amazon Redshift | Data lands in S3 first; Firehose issues COPY command to Redshift |
| Amazon OpenSearch | Near-real-time log and search analytics |
| HTTP Endpoint | Generic delivery to any HTTP endpoint |
| Splunk | Log delivery to Splunk HEC |
| Datadog, Dynatrace, New Relic | Third-party monitoring platforms |
| MongoDB | NoSQL delivery |

**Redshift note:** Firehose writes to S3 first (intermediate), then issues a Redshift COPY command. There is a delay of both the buffer time + COPY execution.

### Buffering

| Buffer Setting | Min | Max | Notes |
|---|---|---|---|
| Buffer size | 1 MB | 128 MB | Delivery triggered when size reached |
| Buffer interval | 60 seconds | 900 seconds | Delivery triggered when time reached |
| Whichever first | — | — | Trigger on whichever condition is met first |

**Minimum 60-second buffer = near-real-time, not real-time.** This is a critical exam distinction vs KDS.

### Lambda Transformation

- Firehose can invoke a Lambda function to transform records before delivery.
- Use for: format conversion, data enrichment, filtering, encryption.
- Lambda receives batches of records, returns transformed records.
- Failed records can be sent to a separate S3 bucket (source record backup).

### Data Format Conversion

- Firehose can convert formats without Lambda: JSON → Parquet/ORC (using AWS Glue schema registry).
- Parquet/ORC are columnar formats — better for Athena/Redshift Spectrum queries.

---

## Kinesis Data Analytics (KDA) — Managed Apache Flink

### Overview

| Feature | Details |
|---|---|
| Engine | Apache Flink (managed by AWS) |
| Input sources | Kinesis Data Streams, Kinesis Data Firehose |
| Output destinations | KDS, KDF, Lambda |
| Programming | Java, Scala, Python (Flink APIs) OR SQL (legacy KDA for SQL) |
| Use case | Real-time aggregations, anomaly detection, filtering, enrichment, sessionization |
| Scaling | Automatic — managed by AWS |
| State management | Checkpointing to S3 (Flink checkpoints for fault tolerance) |

### Common Use Cases

| Use Case | Pattern |
|---|---|
| Real-time dashboards | KDS → KDA → KDS → Lambda → API |
| Anomaly detection | KDS → KDA (ML-based anomaly) → SNS alert |
| Sessionization | Group events into sessions by user ID with time window |
| Running averages | Sliding window or tumbling window aggregations |
| Filtering | Remove unwanted records before delivery to Firehose |
| Format enrichment | Join streaming data with reference data in S3 |

---

## Kinesis vs SQS vs SNS — Master Comparison

| Feature | Kinesis Data Streams | SQS Standard | SQS FIFO | SNS |
|---|---|---|---|---|
| Pattern | Pull/fan-out streaming | Queue / decouple | Ordered queue | Pub/sub push |
| Ordering | Within shard (partition key) | No guarantee | Yes — strict FIFO | No |
| Replay | Yes (up to 365 days) | No (deleted after consume) | No | No |
| Multiple consumers | Yes (fan-out naturally) | No (one consumer gets message) | No (one consumer) | Yes (fan-out to all subscribers) |
| Retention | 24h–365 days | Up to 14 days | Up to 14 days | Not retained |
| Max message size | 1 MB | 256 KB | 256 KB | 256 KB |
| Throughput | Shard-based (1MB/s write per shard) | Nearly unlimited | 300 msg/s (3000 with batching) | Very high |
| Delivery | At-least-once (standard) | At-least-once | Exactly-once (deduplication) | At-least-once |
| Use case | Real-time analytics, log ingestion | Work queues, decoupling | Ordered processing (FIFO required) | Fan-out notifications |
| Consumers | Multiple independent consumers | One consumer per message | One consumer per message | All subscribers receive |

---

## Use Case Decision Guide

| Scenario | Service | Reason |
|---|---|---|
| Real-time clickstream analytics | KDS + KDA | Real-time processing of high-volume events |
| Deliver logs to S3 | Kinesis Data Firehose | Managed delivery, no code, near-real-time |
| Deliver logs to OpenSearch | Kinesis Data Firehose | Built-in destination |
| Multiple apps reading same stream independently | KDS + Enhanced Fan-Out | Each app gets dedicated 2 MB/s per shard |
| Real-time fraud detection ML | KDS + KDA (Flink) | Sub-second latency, stateful computations |
| Decouple microservices, one-to-one | SQS Standard | Message queue semantics, one consumer |
| Order processing with strict ordering | SQS FIFO | Strict ordering, deduplication |
| Push notification to 100 Lambda functions | SNS | Fan-out — all 100 subscribers receive |
| Deliver events to S3 + SQS + Lambda | SNS fan-out → multiple SQS queues | Fan-out pattern, each queue has own consumer |
| IoT sensor data to S3 (60s lag OK) | Kinesis Firehose | Simplest path, no shard management |
| IoT sensor data real-time (< 1s) | KDS | Real-time, full control |
| Apache Kafka managed by AWS | Amazon MSK | Kafka-compatible streaming |

---

## Exam Traps — Critical Distinctions

| Trap | Correct Answer |
|---|---|
| Firehose is real-time | FALSE — minimum 60-second buffer. Firehose is NEAR-real-time. |
| Firehose can replay data | FALSE — no replay, no retention. Use KDS for replay. |
| KDS consumers manage checkpointing | TRUE — KCL uses DynamoDB for checkpointing; standard GetRecords requires managing IteratorType |
| Enhanced Fan-Out reduces cost | FALSE — Enhanced Fan-Out INCREASES cost but reduces IteratorAge (latency) |
| KDS records ordered across shards | FALSE — ordering is only WITHIN a shard, not across shards |
| On-Demand mode cheaper than provisioned | FALSE — On-Demand is more expensive per GB at steady, predictable load |
| SQS FIFO max throughput | 300 messages/s per API call; 3,000/s with batching. Not infinite. |
| KDS and SQS both provide replay | FALSE — SQS messages are deleted after consumption; KDS retains data |
| Partition key must be unique | FALSE — same partition key = same shard (intentional for ordering). Unique keys → even distribution. |
| Firehose requires shard management | FALSE — Firehose is fully managed; no shards. KDS requires shard management. |
| KDA SQL is same as Managed Flink | No — KDA SQL is the legacy product; Managed Apache Flink is the current version |
| Lambda with KDS guaranteed exactly-once | FALSE — Lambda + KDS = at-least-once delivery. Use idempotent processing. |
| IteratorAge = 0 means problem | FALSE — IteratorAge = 0 is ideal (consumer is caught up). HIGH IteratorAge = problem. |
