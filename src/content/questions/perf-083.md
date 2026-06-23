---
id: "perf-083"
domain: "performant"
service: "Lambda"
difficulty: "medium"
type: "single"
options:
  A: "Lambda DLQ captures both successful and failed asynchronous invocation events"
  B: "Lambda DLQ and Lambda Destinations are functionally identical; both capture only failed events"
  C: "Lambda Destinations can route both successful and failed async invocation results to different targets; DLQ only captures failures"
  D: "Lambda Destinations replace DLQ and cannot be used together on the same function"
answer: ["C"]
tags: ["lambda", "destinations", "dlq", "async", "error-handling"]
---

An architect is designing an event-driven order processing system using Lambda with asynchronous invocation. They need to route successfully processed orders to an SQS queue for downstream fulfillment, and route failed orders to a separate SQS queue for manual review. Which Lambda feature supports routing BOTH success and failure events to different destinations?

### Explanation

**C is correct.** Lambda Destinations, introduced in 2019, allow configuring separate targets for successful (on-success) and failed (on-failure) asynchronous invocations. Supported destinations include SQS queues, SNS topics, Lambda functions, and EventBridge. This is exactly the capability needed — success to one queue, failure to another. A Dead Letter Queue (DLQ), by contrast, captures only failed events (after all retry attempts are exhausted) and supports only SQS and SNS as targets. Lambda Destinations are the more powerful and preferred modern alternative.

**A is wrong.** Lambda DLQ does not capture successful events — it only receives the event payload after a failed asynchronous invocation exhausts its retry attempts (default 2 retries). Success events are silently dropped unless a Destinations on-success target is configured.

**B is wrong.** Lambda DLQ and Destinations are not functionally identical. DLQ captures only failures and supports only SQS/SNS. Destinations support both success and failure routing to SQS, SNS, Lambda, or EventBridge. Destinations also include richer metadata about the invocation result.

**D is wrong.** Lambda DLQ and Destinations can be used together on the same function. However, if both a DLQ and an on-failure Destination are configured, the Destination takes precedence for routing failure events. They are not mutually exclusive, but Destinations supersede DLQ for async failures.
