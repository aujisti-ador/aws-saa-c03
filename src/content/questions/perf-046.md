---
id: "perf-046"
domain: "performant"
service: "Kinesis"
difficulty: "medium"
type: "single"
options:
  A: "Use a single Amazon SQS standard queue; consumers poll the queue and process events in any order."
  B: "Use Amazon Kinesis Data Streams with a shard-per-device partition key; each consumer processes events from its assigned shards in order."
  C: "Use Amazon SNS with fan-out to multiple Lambda functions, one per device type."
  D: "Use Amazon SQS FIFO queues with one queue per device, with device ID as the message group ID."
answer: ["B"]
tags: ["kinesis", "data-streams", "sharding", "ordering", "iot", "real-time"]
---

An IoT company collects telemetry data from 10,000 devices. Each device emits sensor readings at 100 events per second. The analytics platform must process events from each individual device in strict chronological order, support up to 1 MB/s write throughput per shard, and replay the last 7 days of data for reprocessing if a bug is found in the consumer logic. Which messaging solution meets all three requirements?

### Explanation

**B is correct.** Amazon Kinesis Data Streams is designed for high-throughput, ordered, real-time data streaming. Using the device ID as the partition key ensures all events from a given device are routed to the same shard, guaranteeing per-device ordering within the shard. Each shard supports up to 1 MB/s write and 2 MB/s read throughput. Kinesis retains stream data for up to 365 days (7-day retention is the standard default, extendable), enabling full replay of historical data for reprocessing. This satisfies all three requirements: ordering, throughput, and replay.

**A is wrong** because SQS standard queues provide at-least-once delivery with no ordering guarantees. Events from the same device can arrive out of order across multiple consumers. There is also no replay capability — once a message is consumed and deleted, it is gone.

**C is wrong** because Amazon SNS with Lambda fan-out is a pub/sub pattern optimised for event fan-out to multiple subscribers. SNS does not preserve ordering, does not guarantee per-device event sequencing, and has no replay mechanism. Lambda functions process events independently and in parallel, breaking chronological order.

**D is wrong** because SQS FIFO queues with message group IDs do preserve ordering within a group and enable per-device sequencing. However, SQS FIFO has a maximum throughput of 300 TPS per queue (3,000 TPS with batching) and a message retention period of only 14 days — not 7-day replay in the Kinesis sense. More critically, SQS FIFO does not support replay: consumed messages cannot be re-read from the beginning of the stream.
