---
title: "SQS, SNS & EventBridge"
order: 0
topicTitle: "SQS, SNS & EventBridge"
topicDomain: "resilient"
topicService: "SQS"
topicOrder: 12
topicSummary: "Decoupling with SQS/SNS/EventBridge — message queuing, fan-out patterns, event routing, and Kinesis for streaming."
topicTags: ["sqs", "sns", "eventbridge", "kinesis", "messaging", "decoupling", "fanout"]
---

## Messaging Services — High-Level Comparison

| Service | Model | Delivery | Ordering | Best For |
|---|---|---|---|---|
| **SQS Standard** | Queue (pull) | At-least-once | Best-effort | Decoupling, high-throughput async processing |
| **SQS FIFO** | Queue (pull) | Exactly-once | Strict per group | Ordered processing, financial transactions |
| **SNS** | Pub/Sub (push) | At-least-once | No guarantee (FIFO variant exists) | Fan-out to multiple subscribers |
| **SNS FIFO** | Pub/Sub (push) | Exactly-once | Ordered per group | Ordered fan-out to SQS FIFO queues |
| **EventBridge** | Event bus | At-least-once | No guarantee | Complex routing, SaaS events, scheduling |
| **Kinesis Data Streams** | Streaming | At-least-once | Ordered per shard | Real-time analytics, replay, ordered streaming |
| **Kinesis Firehose** | Delivery pipeline | At-least-once | No | Near-real-time delivery to S3/Redshift/OpenSearch |
| **Amazon MQ** | Broker | Depends on protocol | Depends | Migrating on-prem JMS/AMQP/MQTT/STOMP apps |

---

## SQS Standard Queue

### Key Parameters

| Parameter | Value | Notes |
|---|---|---|
| Message size | Up to 256 KB | Use Extended Client Library + S3 for larger |
| Retention period | 1 minute – 14 days | Default: 4 days |
| Visibility timeout | 0 – 12 hours | Default: 30 seconds |
| Delivery | At-least-once | Duplicates possible — design idempotent consumers |
| Ordering | Best-effort | No strict ordering |
| Throughput | Unlimited | No cap |
| Delay queue | 0 – 15 minutes | Delays delivery of new messages to queue |
| Message deduplication | Not built-in | Handle at application level |

### Visibility Timeout — Deep Dive
- When consumer reads a message, it becomes **invisible** for the visibility timeout duration
- Consumer must **delete** the message before timeout expires, or it reappears for another consumer
- If consumer crashes → message becomes visible again (no data loss)
- **Set visibility timeout** to your maximum expected processing time + buffer
- Use `ChangeMessageVisibility` API to extend timeout while processing a long-running task
- If timeout is too short: duplicate processing. If too long: failed message takes long to retry.

### Long Polling vs Short Polling

| | Short Polling | Long Polling |
|---|---|---|
| Behavior | Returns immediately (even if empty) | Waits up to 20s for messages |
| API calls | More (wasteful on empty queue) | Fewer (cost savings) |
| Latency | No additional wait | Up to 20s wait |
| Configuration | `WaitTimeSeconds=0` | `WaitTimeSeconds=1–20` |
| Recommendation | Avoid | Always prefer long polling |

> Best practice: Always enable long polling with `WaitTimeSeconds=20` to reduce cost and empty responses.

### Dead Letter Queue (DLQ)
- Separate SQS queue for messages that fail processing repeatedly
- Configure via **redrive policy**: `maxReceiveCount` = number of receive attempts before moving to DLQ
- Same queue type as source (FIFO source requires FIFO DLQ)
- DLQ retention should be **longer** than source queue retention
- Use DLQ for: troubleshooting, alerts on message failures, manual reprocessing
- **DLQ redrive**: send messages back from DLQ to source queue after fixing the bug

### SQS Extended Client Library
- For messages larger than 256 KB
- Stores large payload in **S3**, sends pointer (S3 reference) in SQS message
- Consumer retrieves S3 object using pointer
- Requires: Java/Python SDK library + S3 bucket + appropriate IAM permissions

---

## SQS FIFO Queue

### Key Differences from Standard

| Feature | Standard | FIFO |
|---|---|---|
| Throughput | Unlimited | 300 TPS without batching / 3,000 TPS with batching |
| Ordering | Best-effort | Strict within message group |
| Delivery | At-least-once | Exactly-once (deduplication) |
| Name requirement | Any name | Must end in `.fifo` |
| Message Group ID | Not applicable | Groups messages into ordered lanes |
| Deduplication ID | Not applicable | Prevents duplicate processing |

### Message Group ID
- Groups messages into ordered, independent lanes
- All messages with the same group ID are processed in order
- Multiple group IDs allow **parallel ordered processing** (like multiple FIFO lanes)
- Consumers process one group at a time

### Deduplication
- **Content-based deduplication**: SHA-256 hash of message body (enable at queue level)
- **Explicit deduplication ID**: specify unique `MessageDeduplicationId` per message
- Deduplication window: **5 minutes** — duplicate messages within window are discarded

---

## SQS + Auto Scaling Pattern

```
SQS Queue → CloudWatch Alarm (ApproximateNumberOfMessagesVisible) → Auto Scaling Group
```
- Scale out EC2 consumers when queue depth grows
- Scale in when queue drains
- Common exam pattern for decoupled, scalable architectures

---

## Amazon SNS — Pub/Sub

### Core Concepts
- **Publisher** sends one message to a **Topic**
- SNS pushes to **all subscribers** simultaneously (fan-out)
- **Push model** — SNS delivers to subscribers; subscribers do not poll
- SNS does **not** store or queue messages (no replay, no durability buffer)
- If subscriber is unavailable → message is lost (unless retried per retry policy)

### Subscriber Types

| Subscriber | Protocol | Notes |
|---|---|---|
| **SQS** | SQS | Most reliable — SQS stores message |
| **Lambda** | Lambda | Async invocation |
| **HTTP/HTTPS** | HTTP/HTTPS | Retry policy with exponential backoff |
| **Email** | Email / Email-JSON | Manual subscription confirmation required |
| **SMS** | SMS | Phone numbers |
| **Mobile Push** | APNs (iOS), GCM/FCM (Android) | Mobile device push notifications |
| **Kinesis Data Firehose** | Firehose | Fan-out to S3/Redshift/OpenSearch |

### SNS Key Limits

| Parameter | Value |
|---|---|
| Message size | Up to 256 KB |
| Topics per account | 100,000 |
| Subscriptions per topic | 12,500,000 |
| Message retention | No retention (push-only) |

### SNS Message Filtering
- Attach a **filter policy** (JSON) to a subscription
- SNS only delivers messages matching the filter (based on message attributes)
- Reduces unnecessary processing at consumer (SQS only receives relevant messages)
- Without filter: all subscribers receive all messages
- Filter applies to **message attributes**, not message body (standard SNS)

**Example filter policy:**
```json
{
  "order_status": ["shipped", "delivered"],
  "customer_tier": ["premium"]
}
```

---

## SNS FIFO

- **Ordered** delivery per message group ID
- **Exactly-once** delivery with deduplication ID
- **Only SQS FIFO queues** can subscribe to SNS FIFO topics
- Throughput: 300 msg/s (3,000 with batching)
- Use for: ordered event fan-out (banking, trading, inventory updates)

---

## SNS + SQS Fan-Out Pattern (Critical Exam Pattern)

```
Publisher → SNS Topic → SQS Queue A (consumer A)
                     → SQS Queue B (consumer B)
                     → SQS Queue C (consumer C)
```

**Benefits:**
- Publisher sends one message; multiple independent consumers process it
- Each SQS queue provides **durability** (message stored even if consumer is down)
- Consumers process at their own pace independently
- Add new consumers (SQS queues) without changing the publisher

**Common use cases:**
- S3 event → SNS → multiple SQS (analytics + archival + notification in parallel)
- Order placed → SNS → SQS for fulfillment + SQS for email + SQS for fraud detection
- Cross-region fan-out via SNS + SQS in different regions

---

## Amazon EventBridge

### Core Components

| Component | Description |
|---|---|
| **Event Bus** | Receives events; default (AWS services), custom (your apps), partner (SaaS) |
| **Rule** | Matches events by pattern; routes to targets |
| **Target** | Where matching events are sent (up to 5 per rule) |
| **Event Pattern** | JSON-based filter: source, detail-type, detail fields |
| **Archive** | Store events for future replay |
| **Schema Registry** | Auto-discovers and stores event schemas |
| **Pipes** | 1-to-1 connection: source → filter → enrichment → target |
| **Scheduler** | Create one-time or recurring schedules (replaces CloudWatch Events) |

### Event Sources
- **AWS services:** S3, EC2, RDS, Lambda, CodePipeline, ECS, Kinesis, etc. (default event bus)
- **Custom applications:** put events via API (custom event bus)
- **SaaS partners:** Zendesk, Shopify, Datadog, etc. (partner event bus)

### Event Targets (20+ options)

| Category | Targets |
|---|---|
| Compute | Lambda, ECS Task, Batch, Step Functions, EC2 |
| Messaging | SQS, SNS, Kinesis Data Streams, Kinesis Firehose |
| Integration | API Gateway, EventBridge API Destinations (HTTP) |
| Management | CloudWatch Logs, Systems Manager, CodePipeline |

### EventBridge Scheduler
- Create **cron or rate-based schedules** without needing a trigger event
- One-time or recurring
- Invoke Lambda, start ECS tasks, publish to SQS/SNS, call API, etc.
- More powerful than CloudWatch Events for scheduling

### Event Replay (Archive + Replay)
- **Archive:** store events on an event bus for a retention period (or indefinitely)
- **Replay:** replay archived events to re-process them (e.g., after a bug fix, replay last 7 days of events)
- Critical for event sourcing and debugging

---

## EventBridge vs SNS vs SQS — Decision Guide

| Scenario | Service |
|---|---|
| Fan-out to multiple SQS queues | SNS + SQS |
| Complex content-based routing | EventBridge |
| SaaS app events (Zendesk, Shopify) | EventBridge |
| Event replay needed | EventBridge |
| Mobile push notifications | SNS |
| Scheduled tasks | EventBridge Scheduler |
| Simple queue for async processing | SQS |
| Ordered processing | SQS FIFO |
| Ordered fan-out | SNS FIFO + SQS FIFO |

---

## Kinesis Data Streams

### Core Concepts

| Parameter | Value |
|---|---|
| Write throughput per shard | 1 MB/s or 1,000 records/s |
| Read throughput per shard | 2 MB/s (shared) or 2 MB/s **per consumer** (Enhanced Fan-Out) |
| Default retention | 24 hours |
| Max retention | 365 days (with extended retention enabled) |
| Ordering | Ordered within a shard |
| Replay | Yes — read from any position in retention window |
| Partition key | Determines which shard a record goes to |

### Scaling Shards
- **Shard splitting:** split one shard into two (increase throughput)
- **Shard merging:** combine two shards into one (reduce cost)
- **Resharding** takes time and is not instantaneous

### Consumer Types

| Consumer Type | Throughput | Model | Cost | Use Case |
|---|---|---|---|---|
| **Standard (GetRecords)** | 2 MB/s shared across all consumers | Pull | Standard | Up to 5 reads/s per shard |
| **Enhanced Fan-Out** | 2 MB/s **per registered consumer** | Push (subscribe) | Higher | Multiple consumers needing full throughput |

> Enhanced Fan-Out: each consumer gets dedicated 2 MB/s throughput. No competition between consumers. Best for multiple real-time analytics applications reading the same stream.

### Kinesis vs SQS

| Feature | Kinesis Data Streams | SQS |
|---|---|---|
| Ordering | Per-shard ordering | FIFO queue only |
| Replay | Yes (within retention window) | No (message deleted after processing) |
| Multiple consumers | Yes (all read same stream) | No (message consumed by one consumer) |
| Throughput scaling | Add shards | Automatic |
| Consumer model | Pull (or push with EFO) | Pull |
| Retention | Up to 365 days | Up to 14 days |
| Use case | Real-time analytics, log ingestion, replay | Decoupling, async processing |

---

## Kinesis Data Firehose

### Key Characteristics
- **Fully managed** delivery pipeline — no shards to manage
- **Near-real-time** — NOT real-time (minimum 60 second buffer OR 1 MB buffer, whichever comes first)
- **No replay** capability — once delivered, data is gone
- **No storage** within Firehose itself
- Scales automatically

### Destinations

| Destination | Notes |
|---|---|
| **Amazon S3** | Primary destination; Parquet/ORC conversion available |
| **Amazon Redshift** | Via S3 intermediate (COPY command) |
| **Amazon OpenSearch** | Direct delivery |
| **Splunk** | HTTP endpoint |
| **Custom HTTP endpoint** | Any HTTP endpoint |
| **Datadog, New Relic, MongoDB** | Partner endpoints |

### Data Transformation
- Optional **Lambda function** between source and destination
- Transform, enrich, filter records in-flight
- Failed records sent to **S3 error bucket**

### Kinesis Data Streams vs Firehose

| Feature | Kinesis Data Streams | Kinesis Firehose |
|---|---|---|
| Real-time | Yes (<200ms) | No (60s buffer minimum) |
| Replay | Yes | No |
| Storage | Yes (up to 365 days) | No |
| Consumer management | You write consumer code | Fully managed delivery |
| Scaling | Manual (add shards) | Automatic |
| Destinations | Custom (Lambda, EC2, etc.) | S3, Redshift, OpenSearch, Splunk |
| Use case | Real-time processing, replay | Load data into data stores |

> Firehose is a delivery pipeline, not a streaming platform. For real-time processing, use Kinesis Data Streams. For loading data into S3/Redshift/OpenSearch, use Firehose.

---

## Amazon MQ

- Managed **message broker** service for **Apache ActiveMQ** and **RabbitMQ**
- Supports standard messaging protocols: **JMS, AMQP, MQTT, OpenWire, STOMP**
- Use when **migrating** existing on-premises applications that already use these protocols
- **Cannot** replace with SQS/SNS if app requires JMS/AMQP/MQTT (SQS/SNS are proprietary APIs)
- Runs on dedicated broker instances (not serverless like SQS/SNS)
- Less scalable than SQS/SNS — limited by broker instance size
- Supports **Active/Standby** deployment for high availability (failover to standby)

### MQ vs SQS/SNS

| Feature | Amazon MQ | SQS/SNS |
|---|---|---|
| Protocols | JMS, AMQP, MQTT, STOMP | AWS-proprietary API only |
| Migration fit | Existing on-prem JMS apps | New cloud-native apps |
| Scalability | Limited by broker | Virtually unlimited |
| Management | Semi-managed (choose broker size) | Fully managed |
| Use when | Protocol compatibility needed | Building new AWS apps |

---

## Exam Traps — Messaging

| Trap | Correct Answer |
|---|---|
| SQS Standard duplicates | Standard queue = at-least-once; design **idempotent** consumers |
| SQS FIFO throughput | 300 TPS without batching; 3,000 with batching (NOT unlimited) |
| SQS FIFO name | Must end in `.fifo` |
| SNS stores messages | SNS does NOT store messages — push-only, no durability |
| SNS to SQS FIFO | Only SNS FIFO topics can fan-out to SQS FIFO queues |
| DLQ type matching | FIFO source queue requires FIFO DLQ |
| EventBridge for SaaS events | Only EventBridge supports partner (SaaS) event sources |
| Kinesis Firehose real-time | Firehose is near-real-time (60s buffer) — NOT real-time |
| Kinesis replay | Data Streams supports replay; Firehose does NOT |
| Amazon MQ use case | Only when migrating existing JMS/AMQP/MQTT protocols — not for new apps |
| Multiple SQS consumers | Standard SQS — message consumed by ONE consumer. Use SNS fan-out for multiple |
| EventBridge vs CloudWatch Events | EventBridge is the evolution of CloudWatch Events — same underlying service, more features |
| Kinesis vs SQS for ordering | Kinesis = ordered per shard; SQS = only FIFO queue guarantees order |
| Enhanced Fan-Out cost | EFO costs more but gives each consumer dedicated 2 MB/s (no sharing) |
| Visibility timeout extension | Use `ChangeMessageVisibility` API to extend — must be called before timeout expires |

---

## Architecture Patterns

### Pattern 1: Decoupled Processing
```
App → SQS Standard → Consumer EC2/Lambda (Auto Scaling based on queue depth)
```

### Pattern 2: Fan-Out (Multiple Consumers)
```
Event → SNS Topic → SQS Queue A → Consumer A
                 → SQS Queue B → Consumer B
                 → Lambda → Consumer C
```

### Pattern 3: Event-Driven Microservices
```
Service A → EventBridge (custom event bus) → Rule → Lambda (Service B)
                                           → Rule → SQS (Service C)
                                           → Archive (for replay)
```

### Pattern 4: Real-Time Analytics Pipeline
```
Producers → Kinesis Data Streams → Lambda (real-time processing)
                                → Kinesis Firehose → S3 (batch analytics)
                                → Enhanced Fan-Out Consumer 1 (fraud detection)
                                → Enhanced Fan-Out Consumer 2 (monitoring)
```

### Pattern 5: Ordered Processing with Fan-Out
```
Order Service → SNS FIFO Topic → SQS FIFO (fulfillment, ordered)
                              → SQS FIFO (inventory, ordered)
```

### Pattern 6: S3 Event + Multiple Processors
```
S3 (object uploaded) → SNS Topic → SQS A (thumbnail generation)
                               → SQS B (metadata extraction)
                               → Lambda (send notification)
```
> S3 can only send event notifications to one destination — use SNS to fan-out to multiple processors.
