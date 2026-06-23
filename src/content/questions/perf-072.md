---
id: "perf-072"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "Configure DynamoDB Streams and attach an AWS Lambda function as a trigger"
  B: "Poll DynamoDB using a scheduled Lambda function every minute using a Scan operation"
  C: "Enable DynamoDB point-in-time recovery and stream changes to Lambda"
  D: "Use Amazon Kinesis Data Streams as the DynamoDB change data source, then poll from Lambda"
answer: ["A"]
tags: ["dynamodb", "streams", "lambda", "event-driven"]
---

An e-commerce platform needs to automatically update a search index in Amazon OpenSearch Service whenever a product item is created or modified in DynamoDB. The solution must be near-real-time with minimal operational overhead. Which architecture should the architect recommend?

### Explanation

**A is correct.** DynamoDB Streams captures a time-ordered sequence of item-level changes (INSERT, MODIFY, REMOVE) and retains them for 24 hours. AWS Lambda natively integrates with DynamoDB Streams as an event source mapping — Lambda polls the stream and invokes the function with batches of change records. This enables near-real-time, event-driven processing with no polling infrastructure to manage. The Lambda function can then write the changed items to OpenSearch.

**B is wrong.** Polling with a Scan operation every minute is inefficient, costly (Scan reads the entire table), introduces up to 60 seconds of latency, and is operationally fragile. Scan is not a change detection mechanism and cannot reliably identify which items changed since the last poll without additional tracking logic.

**C is wrong.** Point-in-time recovery (PITR) is a backup feature that allows restoring the table to any second within a 35-day retention window. It does not emit change events or stream data to Lambda. It is completely unrelated to event-driven processing.

**D is wrong.** While DynamoDB can export to Kinesis Data Streams (using Kinesis Data Streams for DynamoDB), the standard and simpler approach for Lambda integration is native DynamoDB Streams with Lambda event source mapping. Kinesis Data Streams for DynamoDB is useful when you need longer retention (7 days) or Kinesis Consumer Library features, but the question asks for minimal operational overhead.
