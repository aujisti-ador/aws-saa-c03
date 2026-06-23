---
id: "perf-048"
domain: "performant"
service: "EventBridge"
difficulty: "hard"
type: "single"
options:
  A: "Configure an S3 event notification that directly triggers the Lambda function. This is the simplest integration with the lowest latency and requires no additional services."
  B: "Create an EventBridge rule that matches S3 PutObject events and sends them to an SQS queue. A Lambda function polls the SQS queue, enriches each record, and writes to DynamoDB. Use EventBridge Pipes to connect the SQS queue and Lambda function with a built-in filter and enrichment step."
  C: "Use Amazon EventBridge Pipes to connect the S3 event source directly to Lambda as the target, with a built-in filter to select only .json files and an enrichment Lambda to transform the payload before the target Lambda processes it."
  D: "Use an SNS topic as the event source. S3 sends notifications to SNS, which fans out to both a Lambda function for enrichment and a DynamoDB stream for storage, running them in parallel."
answer: ["B"]
tags: ["eventbridge", "eventbridge-pipes", "sqs", "lambda", "event-driven", "filtering", "enrichment"]
---

A data pipeline must process JSON files uploaded to Amazon S3. For each upload, the system must: filter for files with a `.json` extension only, enrich the event payload by calling an external metadata API, then pass the enriched record to a processing Lambda function that writes results to DynamoDB. The team wants to use a managed, low-code approach to wire these stages together without custom orchestration code. Which architecture BEST meets this requirement using AWS-native event-driven capabilities?

### Explanation

**B is correct.** Amazon EventBridge Pipes provides a managed point-to-point event pipeline with built-in filtering, optional enrichment, and a target — exactly matching the requirements. S3 events go to EventBridge via EventBridge rules (S3 EventBridge integration), which routes filtered `.json` events to an SQS queue (source). EventBridge Pipes connects the SQS queue source to the processing Lambda target, with: a filter step (select only `.json` extension events), an enrichment step (call the metadata API Lambda or API Gateway), and the target (processing Lambda). This eliminates the need to write custom orchestration code in the processing Lambda to handle filtering and enrichment.

**A is wrong** because a direct S3 → Lambda trigger provides no built-in filtering (the Lambda must inspect every file and discard non-JSON ones in code) and no enrichment stage (the Lambda must call the external API itself within the function). This works but violates the "low-code, managed approach" requirement and embeds pipeline logic inside application code rather than in infrastructure.

**C is wrong** because EventBridge Pipes does not natively support S3 as a source. The supported sources for EventBridge Pipes include SQS, Kinesis, DynamoDB Streams, Amazon MQ, MSK, and Kafka — not S3 directly. S3 events must first be sent to SQS or another supported source before Pipes can consume them. This option misrepresents the Pipes capabilities and would fail.

**D is wrong** because this architecture (S3 → SNS → Lambda + DynamoDB) runs enrichment and storage in parallel fan-out, which does not match the requirement for a sequential pipeline (enrich first, then process and write). SNS fan-out does not provide a guaranteed sequencing of enrichment before target processing. Additionally, DynamoDB streams are a change-data-capture mechanism from DynamoDB, not an intake point for S3 event data.

### Key Facts

- EventBridge Pipes supported sources: SQS, Kinesis Data Streams, DynamoDB Streams, Amazon MQ, MSK, self-managed Kafka.
- EventBridge Pipes has three optional stages: Filter → Enrichment → Target.
- S3 must integrate via EventBridge rules + SQS (not directly into Pipes) because S3 is not a Pipes source.
- Enrichment can be a Lambda function, API Gateway, Step Functions, or EventBridge API destination.
