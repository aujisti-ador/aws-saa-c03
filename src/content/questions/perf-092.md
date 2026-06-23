---
id: "perf-092"
domain: "performant"
service: "Kinesis"
difficulty: "hard"
type: "single"
options:
  A: "Use Amazon Kinesis Data Streams; it provides Apache Kafka API compatibility for existing Kafka clients"
  B: "Use Amazon MSK when you need long-term message retention exceeding 365 days"
  C: "Use Amazon MSK (Managed Streaming for Apache Kafka) for Kafka API compatibility and existing Kafka tooling"
  D: "Use Amazon MSK when you need serverless auto-scaling with no broker infrastructure to manage"
answer: ["C"]
tags: ["kinesis", "msk", "kafka", "streaming", "architecture"]
---

A data engineering team is migrating an on-premises Apache Kafka cluster to AWS. They use Kafka-native producer and consumer clients, Kafka Streams for stateful processing, and MirrorMaker for cross-cluster replication. They want to minimize code changes. Which AWS streaming service is the BETTER fit, and why?

### Explanation

**C is correct.** Amazon MSK (Managed Streaming for Apache Kafka) runs fully managed Apache Kafka clusters on AWS. It is wire-compatible with the Apache Kafka API, meaning existing Kafka producers, consumers, Kafka Streams applications, and MirrorMaker configurations work without code changes — only the broker endpoint changes. MSK supports Kafka's full feature set including topics, partitions, consumer groups, and replication protocols. This is the right choice when Kafka API compatibility is required.

**A is wrong.** Kinesis Data Streams does not implement the Apache Kafka API. Kinesis uses its own API (PutRecord, GetRecords, SubscribeToShard). Kafka clients cannot connect to Kinesis without rewriting the producer/consumer code using the Kinesis SDK or KPL/KCL. For a team requiring Kafka API compatibility, Kinesis requires significant code changes.

**B is wrong.** MSK (Kafka) can retain data based on log retention bytes/time configurations, but neither Kinesis nor MSK is designed as a long-term archive beyond a year — S3 is the appropriate service for multi-year data retention. Kinesis Data Streams supports retention up to 365 days. This statement misidentifies MSK's value proposition.

**D is wrong.** MSK is not serverless by default — it requires provisioning broker instances. MSK Serverless does provide auto-scaling without broker management, but the statement as presented implies the base MSK service is serverless, which is incorrect. Kinesis Data Streams is closer to serverless (capacity configured via shards, no broker VMs to manage).
