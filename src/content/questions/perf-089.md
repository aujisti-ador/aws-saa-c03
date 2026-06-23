---
id: "perf-089"
domain: "performant"
service: "Kinesis"
difficulty: "medium"
type: "single"
options:
  A: "Amazon Kinesis Data Streams with a 24-hour retention period and Lambda consumers"
  B: "Amazon MSK (Managed Streaming for Apache Kafka) with a 10-second retention"
  C: "Amazon SQS FIFO queue delivering messages to an EC2 consumer fleet"
  D: "Amazon Kinesis Data Firehose delivering directly to Amazon S3 with a 60-second buffer interval"
answer: ["D"]
tags: ["kinesis", "firehose", "s3", "buffer", "near-real-time"]
---

A log aggregation system must collect application logs from hundreds of microservices and deliver them to Amazon S3 for long-term storage and analysis. The team does not require true real-time processing but needs logs available in S3 within approximately 60 seconds. They want a fully managed, serverless delivery pipeline with no consumer code to maintain. Which solution is MOST appropriate?

### Explanation

**D is correct.** Amazon Kinesis Data Firehose (now called Amazon Data Firehose) is a fully managed service that loads streaming data into destinations like S3, Redshift, and OpenSearch without any consumer code. The minimum buffer interval is 60 seconds (or 1 MB of data, whichever is reached first), meaning data lands in S3 within approximately 60 seconds. There are no shards to manage, no consumers to scale, and no code to maintain — exactly matching the requirements.

**A is wrong.** Kinesis Data Streams with Lambda provides real-time processing capability but requires writing and maintaining Lambda consumer code. The team explicitly wants no consumer code to maintain. Additionally, Kinesis Data Streams charges per shard-hour and requires capacity planning, unlike Firehose's auto-scaling serverless model.

**B is wrong.** Amazon MSK is appropriate for complex event streaming with Apache Kafka compatibility, but it is not serverless — it requires provisioning and managing broker nodes. A 10-second retention window is also extremely short for a log aggregation use case. MSK is overengineered for simple log-to-S3 delivery.

**C is wrong.** SQS FIFO with an EC2 consumer fleet requires maintaining EC2 instances, writing consumer application code, and managing the S3 write logic. This is high operational overhead compared to the fully managed Firehose pipeline. SQS also deletes messages after consumption, losing replay capability.
