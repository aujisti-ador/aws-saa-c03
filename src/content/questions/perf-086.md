---
id: "perf-086"
domain: "performant"
service: "Kinesis"
difficulty: "medium"
type: "single"
options:
  A: "Amazon SQS Standard Queue, because it provides unlimited throughput and simple consumer scaling"
  B: "Amazon SNS with SQS fan-out, because it can deliver messages to multiple subscriber queues simultaneously"
  C: "Amazon SQS FIFO Queue, because it preserves message ordering within message groups"
  D: "Amazon Kinesis Data Streams, because it supports message replay and real-time analytics with multiple consumers"
answer: ["D"]
tags: ["kinesis", "sqs", "streaming", "replay", "real-time"]
---

A stock trading platform ingests market data events and requires: (1) multiple independent consumer applications to each read the full stream of events, (2) the ability to replay events from the past 7 days, and (3) processing of events in the order they were received per stock ticker. Which AWS service BEST satisfies all three requirements?

### Explanation

**D is correct.** Kinesis Data Streams is purpose-built for real-time streaming with multiple consumers. Each consumer reads the full stream independently using its own shard iterator — adding a consumer does not remove events for others. Events are retained for 24 hours by default (extendable to 7 days with extended data retention or 365 days with long-term retention), enabling replay. Ordering is guaranteed within a shard, and records with the same partition key (e.g., stock ticker) are always routed to the same shard, preserving per-ticker ordering.

**A is wrong.** SQS Standard Queue is a message queue where each message is consumed by only one consumer (competing consumers). Once a message is read and deleted, it cannot be replayed. Standard queues also do not guarantee ordering. It does not satisfy the multiple-consumer or replay requirements.

**B is wrong.** SNS with SQS fan-out delivers a copy of each message to multiple SQS queues, which can serve different consumers. However, SQS does not support replay — messages deleted from the queue cannot be re-consumed. This pattern also does not guarantee ordering across the full stream.

**C is wrong.** SQS FIFO Queue preserves ordering within message groups and ensures exactly-once processing, but like Standard queues, it is a competing consumer model — only one consumer reads each message. Replay is not supported; once a message is consumed, it is gone. Multiple independent consumers reading the same event stream is not possible with FIFO.
