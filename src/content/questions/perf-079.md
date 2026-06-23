---
id: "perf-079"
domain: "performant"
service: "Lambda"
difficulty: "hard"
type: "single"
options:
  A: "Configure a Lambda Dead Letter Queue (DLQ) to capture individual failed message IDs"
  B: "Set the SQS event source mapping batch size to 1 and disable bisect-on-error"
  C: "Enable Lambda Destinations with an on-failure destination pointing to an SQS queue"
  D: "Set a large batch size and enable BisectBatchOnFunctionError to isolate failed messages"
answer: ["D"]
tags: ["lambda", "sqs", "batch", "bisect-on-error", "event-source-mapping"]
---

A Lambda function processes messages from an SQS queue using event source mapping with a batch size of 100. Occasionally, a single malformed message in a batch causes the entire batch to fail and return to the queue, triggering repeated processing failures for the 99 good messages. What configuration change BEST resolves this issue while maintaining throughput?

### Explanation

**D is correct.** The BisectBatchOnFunctionError feature (enabled on the Lambda event source mapping) automatically splits a failing batch in half and retries each half independently when the function returns an error. This recursively isolates the bad message(s) until individual messages are identified, allowing the good messages to succeed and only the truly problematic message(s) to be sent to the SQS dead-letter queue. This maintains high throughput with large batch sizes while still handling poison messages gracefully.

**A is wrong.** A Lambda DLQ captures the event payload for async invocations, not for SQS event source mapping failures. For SQS event source mapping, failed messages are controlled by the SQS queue's own Dead Letter Queue configuration and the Lambda event source mapping's bisect-on-error settings. Lambda DLQ does not integrate with SQS-triggered Lambda in the way described.

**B is wrong.** Setting batch size to 1 would ensure each message is processed individually (eliminating batch contamination), but it dramatically reduces throughput and increases Lambda invocation cost — 100x more invocations for the same message volume. This is an extreme solution when bisect-on-error achieves the same isolation at scale.

**C is wrong.** Lambda Destinations capture the result of asynchronous invocations (invocations made directly or via SNS/EventBridge). SQS-triggered Lambda uses synchronous event source mapping, not asynchronous invocation. Lambda Destinations do not apply to SQS event source mapping failures.
