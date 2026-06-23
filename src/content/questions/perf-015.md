---
id: "perf-015"
domain: "performant"
service: "Kinesis"
difficulty: "medium"
type: "single"
options:
  A: "Amazon Kinesis Data Streams — real-time streaming ingestion and processing."
  B: "Amazon SQS — queue the data for batch processing."
  C: "Amazon S3 — write log files directly from devices."
  D: "Amazon RDS — insert records into a relational database."
answer: ["A"]
tags: ["kinesis", "streaming", "iot", "real-time"]
---

A company's IoT platform ingests telemetry from 100,000 devices at a rate of 50,000 records per second. The data must be processed in real-time for anomaly detection. Which service is BEST suited for this ingestion workload?

### Explanation

**A is correct.** Kinesis Data Streams is designed for real-time streaming data ingestion at scale. It handles thousands of records per second per shard, data is available within milliseconds of ingestion, and multiple consumers can process the stream in parallel (fan-out). Kinesis integrates with Lambda, Kinesis Data Analytics, and custom applications for real-time processing.

**B is wrong** — SQS is a message queue for decoupling, not for real-time streaming analytics. SQS doesn't maintain record ordering within a stream or support multiple consumers reading the same data (each message is consumed once).

**C is wrong** — writing directly to S3 is a batch pattern, not real-time. The latency from write to availability is too high for real-time anomaly detection.

**D is wrong** — RDS is not designed for 50,000 inserts/second. Relational databases would buckle under this volume and don't support real-time stream processing natively.
