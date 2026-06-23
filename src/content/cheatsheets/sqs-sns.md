---
title: "SQS, SNS & EventBridge Cheatsheet"
domain: "resilient"
order: 10
summary: "SQS Standard vs FIFO, SNS fan-out, EventBridge routing, Kinesis Streams vs Firehose — messaging quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| SQS max message size | 256 KB |
| SQS max retention period | 14 days |
| SQS default retention period | 4 days |
| SQS default visibility timeout | 30 seconds |
| SQS max visibility timeout | 12 hours |
| SQS long poll max wait time | 20 seconds |
| SQS FIFO throughput (no deduplication) | 3,000 messages/s with batching |
| SQS FIFO throughput (per message group) | 300 messages/s (or 3,000 with batching) |
| SQS Standard throughput | Nearly unlimited |
| SQS dead-letter queue (DLQ) max receives | Configurable (1–1000) |
| SNS max topics per account | 100,000 |
| SNS max subscriptions per topic | 12,500,000 |
| SNS max message size | 256 KB |
| EventBridge max rules per bus | 300 |
| EventBridge event size max | 256 KB |
| SQS delay queue max | 900 seconds (15 minutes) |
| SQS message group ID (FIFO) | Required for ordering |

---

## SQS Standard vs FIFO

| Feature | Standard Queue | FIFO Queue |
|---|---|---|
| Throughput | Unlimited (nearly) | 300 msg/s (3,000 with batching) |
| Ordering | Best-effort (not guaranteed) | Strict FIFO within a message group |
| Delivery | At-least-once (possible duplicates) | Exactly-once (deduplication) |
| Deduplication | No | Yes (5-minute deduplication window) |
| Message groups | No | Yes — `MessageGroupId` for ordering within a group |
| DLQ support | Yes | Yes |
| Cost | Lower | Higher |
| Use case | Decoupling, high throughput, duplicates acceptable | Financial transactions, order processing, commands |

**FIFO naming:** Queue name must end in `.fifo`.
**FIFO deduplication ID:** Provide `MessageDeduplicationId` or enable content-based deduplication.

---

## SQS Key Concepts

| Concept | Detail |
|---|---|
| Visibility timeout | Time message is hidden after a consumer reads it. If not deleted in time, becomes visible again. |
| Long polling | Consumer waits up to 20 seconds for messages. Reduces empty responses and API calls. |
| Short polling | Consumer returns immediately (may return empty). More API calls, more cost. |
| Dead-letter queue | Receives messages that fail processing N times (`maxReceiveCount`). |
| Delay queue | Delays delivery of new messages to consumers (0–900 seconds). |
| Message timer | Per-message delay, overrides queue delay (0–900 seconds). |
| Extended client library | Stores large payloads in S3; sends pointer in SQS message. Handles >256 KB payloads. |

**SQS does NOT push messages to consumers** — consumers must poll (pull model). For push, use SNS or EventBridge.

---

## SNS Topics and Subscriptions

**SNS delivery protocols:** HTTP/HTTPS, Email, Email-JSON, SMS, SQS, Lambda, Firehose, mobile push (APNS, GCM/FCM, ADM, Baidu).

**SNS filtering:** Use subscription filter policies (JSON) to deliver only matching messages to each subscriber.
Example: `{"source": ["orders"]}` — subscriber only receives messages with `source = orders`.

**SNS FIFO:** Supports strict ordering and exactly-once delivery to SQS FIFO queues only. Topic name must end in `.fifo`.

**Message encryption:** SNS supports SSE-SQS and SSE-KMS for at-rest encryption.

---

## Fan-Out Pattern (SNS → Multiple SQS)

Architecture: Producer → SNS Topic → Multiple SQS Queues (one per consumer).

Benefits:
- Fully decoupled — adding a new SQS queue = adding a new subscriber.
- Each SQS queue has independent processing and DLQ.
- Guaranteed delivery per queue (even if one consumer is down).

Common use cases: Order processing (notify billing, warehouse, analytics independently), cross-region replication (SNS → SQS in another region via cross-region SNS subscription).

---

## SNS vs SQS vs EventBridge vs Kinesis Decision Table

| Requirement | Service |
|---|---|
| Decouple producer from consumer, pull model | SQS |
| Pub/sub, push to multiple subscribers | SNS |
| Event routing with filtering and transformation | EventBridge |
| High-volume real-time streaming, ordered per shard | Kinesis Data Streams |
| Streaming to S3/Redshift/OpenSearch without consumers | Kinesis Firehose |
| Fan-out to multiple queues | SNS + SQS fan-out |
| Event replay and archive | EventBridge |
| Exactly-once processing, strict ordering | SQS FIFO |
| Mobile push notifications | SNS |
| Audit log of events, trigger based on event pattern | EventBridge |

---

## EventBridge Key Features

| Feature | Detail |
|---|---|
| Event bus types | Default (AWS services), custom, partner (SaaS) |
| Rules | Pattern-based or scheduled (cron/rate) |
| Targets | Lambda, SQS, SNS, Step Functions, Kinesis, API GW, EC2, ECS, SSM, CodePipeline, and more |
| Schema Registry | Auto-discovers and registers event schemas |
| Event replay | Archive events and replay to re-process |
| Cross-account | Yes — resource policy on target event bus |
| Cross-region | Yes — send events to bus in another region |
| Pipes | Connect source (SQS, Kinesis, DynamoDB Streams) to target with filtering and enrichment |

**EventBridge is the successor to CloudWatch Events.** Same underlying service; EventBridge has more features.

---

## Kinesis Streams vs Firehose

| Feature | Kinesis Data Streams (KDS) | Kinesis Data Firehose |
|---|---|---|
| Real-time | Yes (70–200 ms latency) | Near real-time (60s or 1 MB buffer minimum) |
| Data retention | 24 hours (default) to 365 days | No retention — delivers and discards |
| Replay | Yes (within retention window) | No |
| Consumers | Custom consumers (SDK, Lambda, KCL) | AWS managed — you set destination |
| Destinations | Custom (process the data yourself) | S3, Redshift, OpenSearch, Splunk, HTTP endpoint |
| Scaling | Manual (provision shards) or On-Demand | Fully automatic |
| Per-shard limits | 1 MB/s write, 1000 rec/s, 2 MB/s read | N/A (fully managed throughput) |
| Use case | Real-time analytics, custom processing, event sourcing | ETL to S3/Redshift/OpenSearch, log delivery |
| Cost model | Per shard per hour + PUT records | Per GB ingested |

---

## Exam Traps

- **SQS is pull-based (polling).** Producers put messages in the queue; consumers must poll to receive. SNS is push.
- **SQS FIFO ordering is per message group.** Without a `MessageGroupId`, all messages are in one group — effectively one consumer.
- **Visibility timeout default is 30 seconds** — if processing takes longer, message reappears. Extend with `ChangeMessageVisibility`.
- **Long polling (20s) reduces cost** — use it instead of short polling (which hammers the API with empty responses).
- **SNS FIFO can ONLY deliver to SQS FIFO queues** — not Lambda, HTTP endpoints, email, etc.
- **EventBridge and CloudWatch Events use the same service** — EventBridge replaced and extended CloudWatch Events.
- **Kinesis Firehose is NOT real-time** — minimum 60-second buffer. If real-time needed, use KDS with Lambda.
- **KDS data cannot be deleted** before retention expires — design accordingly. To purge, delete and recreate the stream.
- **SNS cannot persist messages** — if no subscribers are available, message is lost. Use SQS for persistence.
- **DLQ must be the same type as the source queue** (Standard DLQ for Standard queue; FIFO DLQ for FIFO queue).
- **SQS delay queue delays all messages**; message timer delays individual messages. Message timer overrides queue delay.
- **EventBridge does not support SQS as a source** (only as a target). Use EventBridge Pipes for SQS → EventBridge.
- **SNS message size is 256 KB** — same as SQS. For larger payloads, use S3 + SNS/SQS to pass S3 reference.
- **FIFO queues have lower throughput** than standard — plan capacity for high-volume ordering use cases.
