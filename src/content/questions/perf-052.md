---
id: "perf-052"
domain: "performant"
service: "SNS"
difficulty: "hard"
type: "single"
options:
  A: "Use a standard Amazon SNS topic with multiple SQS queue subscriptions. Each subscriber's SQS queue receives a copy of the message. Order is not guaranteed, but all subscribers receive all messages."
  B: "Use an Amazon SNS FIFO topic with multiple Amazon SQS FIFO queue subscriptions. Messages are delivered in strict order (by message group ID), with deduplication, and each subscriber receives all messages in the same order."
  C: "Use an Amazon Kinesis Data Stream with multiple consumers. Each consumer reads the stream independently, and the shard key ensures records from the same entity are processed in order by all consumers."
  D: "Use Amazon EventBridge with a rule that fans out to multiple SQS queues. EventBridge guarantees at-least-once delivery in the order events are published."
answer: ["B"]
tags: ["sns-fifo", "sqs-fifo", "ordered-fanout", "deduplication", "message-ordering"]
---

A financial application publishes trade events that must be processed in strict chronological order by three independent downstream systems: a risk engine, an audit logger, and a reporting service. Each system must receive every event in the exact same order the events were published. Duplicate processing of the same trade event must be prevented. Which messaging architecture enforces ordered, deduplicated fan-out to all three subscribers?

### Explanation

**B is correct.** Amazon SNS FIFO topics provide strict message ordering (within a message group) and deduplication (using a deduplication ID or content-based deduplication). SNS FIFO topics only support Amazon SQS FIFO queues as subscribers. Each of the three downstream systems subscribes via its own SQS FIFO queue. SNS FIFO delivers messages to all subscriber queues in the same order they were published, and each SQS FIFO queue preserves that order for its consumer. Content-based deduplication or a MessageDeduplicationId prevents the same trade event from being processed more than once. This is the only AWS messaging architecture that provides ordered fan-out with deduplication to multiple subscribers.

**A is wrong** because standard SNS topics do not guarantee message ordering. The three subscriber SQS queues may receive messages in different orders, and there is no deduplication mechanism. For a financial application where trade chronology is critical, unordered delivery would produce incorrect risk calculations, audit records, and reports.

**C is wrong** because Amazon Kinesis Data Streams does support ordering (within a shard, by partition key) but the fan-out model is different: with Enhanced Fan-Out, multiple consumers each independently read the entire stream in order. This is technically valid for ordered fan-out, but it is a streaming architecture (not a message queue architecture) with different operational characteristics. Kinesis does not provide built-in deduplication — duplicate records must be handled by consumers. Kinesis is more complex to set up for this use case and is not the recommended pattern when SNS FIFO + SQS FIFO is available and simpler.

**D is wrong** because Amazon EventBridge does not guarantee message ordering. EventBridge is an event bus that delivers events at-least-once with no ordering guarantee. EventBridge rules trigger targets independently, and there is no mechanism to ensure all three SQS queues receive events in the same sequence. EventBridge does not support deduplication for fan-out.

### Key Facts

- SNS FIFO topics: ordering within a MessageGroupId, deduplication window of 5 minutes.
- SNS FIFO only supports SQS FIFO queue subscriptions (not Lambda, HTTP, email, etc.).
- SNS FIFO throughput: up to 300 messages/second published (vs. standard SNS at 30M+ messages/second).
- SQS FIFO queues process messages in order within a MessageGroupId; consumers receive them in the published order.
