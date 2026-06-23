---
title: "Kinesis Cheatsheet"
domain: "performant"
order: 14
summary: "KDS shards, Firehose buffering, Analytics — streaming vs queuing decision table."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| KDS write per shard | 1 MB/s or 1,000 records/s (whichever reached first) |
| KDS read per shard (Standard) | 2 MB/s shared across all consumers |
| KDS read per shard (Enhanced Fan-Out) | 2 MB/s per consumer (dedicated) |
| KDS default retention | 24 hours |
| KDS max retention | 365 days |
| KDS max record size | 1 MB |
| KDS shard limit per account | 500 (us-east-1, us-west-2, eu-west-1); 200 others (can request increase) |
| Firehose minimum buffer interval | 60 seconds |
| Firehose minimum buffer size | 1 MB |
| Firehose maximum buffer interval | 900 seconds |
| Firehose maximum buffer size | 128 MB (varies by destination) |
| Firehose record max size | 1 MB |
| Kinesis Analytics SQL max throughput | 1 MB/s |
| Kinesis Analytics Flink | Based on KPUs (Kinesis Processing Units) |
| EFO registered consumers per stream | 20 |
| KDS On-Demand max shards | 200 (auto-scales based on traffic) |

---

## Kinesis Data Streams — Per-Shard Limits

| Direction | Limit | Notes |
|---|---|---|
| Write (ingest) | 1 MB/s per shard | OR 1,000 records/s — first limit reached is enforced |
| Read (Standard) | 2 MB/s per shard | SHARED across all consumers on that shard |
| Read (EFO) | 2 MB/s per shard per consumer | DEDICATED — each registered consumer gets 2 MB/s |
| GetRecords latency | ~200 ms | Standard polling latency |
| SubscribeToShard latency | ~70 ms | EFO with HTTP/2 push — lower latency |

**Shard capacity math:**
- Ingest 10 MB/s → need 10 shards.
- 10 consumers reading standard → each gets 200 KB/s per shard (2 MB/s ÷ 10).
- 10 consumers with EFO → each gets 2 MB/s per shard (no sharing).

---

## Standard Consumer vs Enhanced Fan-Out (EFO)

| Feature | Standard Consumer | Enhanced Fan-Out (EFO) |
|---|---|---|
| Read API | `GetRecords` (pull) | `SubscribeToShard` (HTTP/2 push) |
| Throughput per consumer | Shared 2 MB/s per shard | Dedicated 2 MB/s per shard per consumer |
| Latency | ~200 ms | ~70 ms |
| Cost | Included in shard cost | Additional per-consumer-shard-hour + per-GB charge |
| Max registered consumers | N/A | 20 per stream |
| Use case | Few consumers, cost-sensitive | Many parallel consumers, real-time requirements |

**EFO increases cost significantly.** Only use when low latency or multiple independent consumers are required.

---

## Kinesis Streams vs Firehose vs SQS vs SNS vs EventBridge

| Requirement | Best Service |
|---|---|
| Real-time data processing (ms latency) | Kinesis Data Streams |
| Stream to S3/Redshift/OpenSearch without custom consumers | Kinesis Firehose |
| Ordered processing, exactly-once, strict FIFO | SQS FIFO |
| Decoupled producer-consumer, durable queue | SQS Standard |
| Pub/sub fan-out to multiple subscribers | SNS |
| Event routing with filtering, pattern matching | EventBridge |
| Replay events from the last 24hr–365 days | Kinesis Data Streams |
| Near-real-time ETL to data lake | Kinesis Firehose |
| Low-latency analytics on streaming data | Kinesis Analytics (Flink) |
| Multiple independent consumers on same stream | KDS + EFO |
| Message TTL and DLQ for failed processing | SQS |

---

## Kinesis Firehose

| Feature | Detail |
|---|---|
| Destinations | Amazon S3, Redshift (via S3), OpenSearch, Splunk, HTTP endpoint, Datadog, New Relic, MongoDB |
| Buffering — interval | 60–900 seconds |
| Buffering — size | 1–128 MB (varies by destination) |
| Data transformation | Optional Lambda function for format conversion (JSON → Parquet, CSV → JSON) |
| Data format conversion | Convert JSON to Parquet/ORC using Glue Data Catalog schema |
| Compression | GZIP, SNAPPY, ZIP, HADOOP_SNAPPY (for S3 delivery) |
| Encryption | SSE-KMS |
| Replay | No (data not retained after delivery) |
| Real-time | No — minimum 60-second delay |
| Error handling | Failed records → S3 backup bucket |
| Source | KDS, MSK, direct PUT, CloudWatch Logs, IoT Core |

**Firehose to Redshift:** Firehose first delivers to S3, then issues `COPY` command to Redshift. Intermediate S3 is required.

---

## Retention and Replay

| Service | Retention | Replay |
|---|---|---|
| Kinesis Data Streams | 24 hours (default) to 365 days | Yes — replay from any point in retention window |
| Kinesis Firehose | No retention | No |
| SQS | 4 days (default), max 14 days | No — consumed messages are deleted |
| EventBridge | Archive enabled separately | Yes — with EventBridge Archive and Replay |

**KDS retention extended storage:** 7–365 days costs extra per shard-hour. Default 24 hours is included in shard price.

---

## IteratorAge Metric

| Metric | Meaning | Action |
|---|---|---|
| `GetRecords.IteratorAgeMilliseconds` | Age of the last record returned by `GetRecords` from the stream | High value = consumer is falling behind; add consumers or shards |

**IteratorAge = 0:** Consumer is processing in real time (keeping up).
**IteratorAge > 0 and rising:** Consumer cannot keep up with ingest rate. Scale consumers or shards.
**IteratorAge near retention limit:** Data at risk of expiring before processing. Urgent action needed.

---

## On-Demand vs Provisioned Shards

| Feature | On-Demand | Provisioned |
|---|---|---|
| Shard management | Automatic — KDS adjusts capacity | Manual — you define shard count |
| Scaling | Up to 200 shards automatically | Manual shard split/merge (15 min per operation) |
| Cost | Higher per GB (~2x provisioned) | Lower per shard-hour when predictable |
| Default write capacity | Scales up to 200 shards | Per shard: 1 MB/s |
| Use case | Variable/unpredictable traffic | Known, steady throughput requirements |
| Switch between modes | Yes | Yes |

---

## Kinesis Analytics (Managed Service for Apache Flink)

| Feature | Detail |
|---|---|
| Processing model | Flink streaming jobs or SQL applications |
| Sources | KDS, Firehose |
| Sinks (destinations) | KDS, Firehose, S3, custom (Flink connectors) |
| Use case | Real-time anomaly detection, ETL, time-series analytics, dashboards |
| Scaling | KPU (Kinesis Processing Unit) — 1 KPU = 1 vCPU + 4 GB RAM |
| State management | Managed checkpoints to S3 |
| SQL apps | Reference data from S3; tumbling/sliding/stagger windows |

---

## Common Patterns

**IoT ingestion:** Devices → Kinesis Data Streams → Lambda (real-time alerting) + Firehose (archival to S3).

**Log aggregation:** Application servers → Kinesis Agent → KDS → Lambda (transform) → Firehose → S3 (Parquet format for Athena).

**Real-time dashboards:** KDS → Kinesis Analytics (Flink) → KDS (results) → Lambda → DynamoDB → API Gateway → dashboard.

**Fraud detection:** KDS → Lambda (ML inference) → SNS (alert) + DynamoDB (block list).

---

## Exam Traps

- **Firehose is NOT real-time.** Minimum 60-second buffer. Use KDS + Lambda for true real-time (<1s) processing.
- **KDS is ordered within a shard only.** Across shards, there is no ordering guarantee.
- **EFO increases cost** — each registered consumer-shard-hour is billed separately. Avoid for cost-sensitive scenarios.
- **Standard consumer throughput is shared** — 10 consumers reading the same shard each get 200 KB/s, not 2 MB/s each.
- **Kinesis shard split/merge takes ~15 minutes** — plan ahead for capacity changes; cannot split instantaneously.
- **KDS On-Demand mode costs roughly 2x provisioned** per GB — use provisioned for high-volume steady workloads.
- **IteratorAge rising = consumer falling behind** — add shards (increases write AND read capacity) or add EFO consumers.
- **Firehose to Redshift must go through S3 first** — Firehose stages data in S3, then triggers Redshift COPY.
- **KDS data expiry is not recoverable** — once data exceeds the retention period, it is gone. Set retention based on processing SLAs.
- **Firehose does not retain data** — if delivery fails permanently (after retries), data goes to an error S3 bucket configured by you.
- **KDS maximum record size is 1 MB** — same as Firehose. Larger payloads must be chunked or stored in S3 with a pointer.
- **KDS On-Demand auto-scales to 200 shards max** by default — this may not be enough for very high-throughput use cases.
- **SQS vs KDS:** SQS is simpler (no shards, managed), better for task queues. KDS is for streaming data, ordering within shard, replay.
