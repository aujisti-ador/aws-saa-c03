---
id: "perf-038"
domain: "performant"
service: "SQS"
difficulty: "medium"
type: "single"
options:
  A: "Switch to Amazon SQS FIFO queues, which support higher throughput through message deduplication and ordering guarantees."
  B: "Enable SQS short polling and reduce the visibility timeout to allow consumers to process messages faster."
  C: "Use SQS long polling, increase the number of consumer instances, and batch messages (up to 10 per ReceiveMessage call) to maximize throughput."
  D: "Enable SQS delay queues with a 0-second delay to ensure messages are immediately available to all consumers."
answer: ["C"]
tags: ["sqs", "long-polling", "batching", "throughput"]
---

A company processes order events using Amazon SQS Standard queues and Lambda consumers. The queue is building up a backlog during traffic spikes because individual Lambda invocations process one message at a time and short-polling consumers frequently receive empty responses, wasting invocations. Which combination of SQS optimizations MOST increases throughput and reduces wasted API calls?

### Explanation

**C is correct.** Long polling (WaitTimeSeconds up to 20) causes `ReceiveMessage` calls to wait for messages to arrive instead of returning immediately with empty responses, reducing wasted API calls and cost. Batching (up to 10 messages per `ReceiveMessage` or Lambda event) increases the amount of work done per invocation. Scaling the number of consumer instances or Lambda concurrency increases parallel processing. Together, these three techniques compound to significantly increase overall queue throughput.

**A is wrong** because SQS FIFO queues enforce ordering and exactly-once processing, which adds overhead and *reduces* maximum throughput — FIFO queues support up to 3,000 messages/second with batching (vs. nearly unlimited for Standard queues). Switching to FIFO when ordering is not a stated requirement reduces throughput rather than increasing it.

**B is wrong** because short polling returns immediately even if the queue is empty, generating many wasted API calls — the exact problem described. The question specifically identifies short-polling empty responses as a problem; reducing visibility timeout addresses a different concern (re-processing speed), not throughput or empty-response waste.

**D is wrong** because delay queues postpone the delivery of new messages by a specified amount of time. A 0-second delay is simply the default behavior and does not change polling efficiency, batch size, or consumer parallelism. Delay queues are used to introduce intentional delays (e.g., retry backoff), not to improve throughput.
