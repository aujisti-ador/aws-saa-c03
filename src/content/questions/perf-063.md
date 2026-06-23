---
id: "perf-063"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Enable DynamoDB Global Tables, which automatically enables cross-region replication without any prerequisites"
  B: "Enable DynamoDB Global Tables after ensuring DynamoDB Streams is enabled on the table"
  C: "Enable DynamoDB Global Tables and configure synchronous replication to ensure no data loss between regions"
  D: "Create a separate DynamoDB table in each region and use a custom Lambda function to replicate changes"
answer: ["B"]
tags: ["dynamodb", "global-tables", "streams", "multi-region"]
---

A retail company operates globally and wants to use Amazon DynamoDB Global Tables to replicate their product catalog across three AWS Regions for low-latency reads and writes worldwide. A solutions architect is setting up the configuration. What is a required prerequisite for enabling DynamoDB Global Tables?

### Explanation

**B is correct.** DynamoDB Global Tables require DynamoDB Streams to be enabled on the table. Streams capture item-level changes in a time-ordered sequence, and Global Tables uses this change stream as the mechanism to replicate modifications across all replica regions. Without Streams enabled, Global Tables cannot function. Additionally, all replica tables must have identical table names and identical partition key schemas.

**A is wrong** because Global Tables does have prerequisites. You cannot simply enable it without DynamoDB Streams. AWS will reject the Global Tables configuration if Streams is not active on the table.

**C is wrong** because DynamoDB Global Tables uses asynchronous (not synchronous) multi-active replication across regions. While it delivers "up to 99.999% availability" and typical sub-second replication, it is not synchronous. In a partition event, there is a theoretical possibility of write conflicts, which DynamoDB resolves using a "last writer wins" approach.

**D is wrong** because this is a manual, error-prone approach that defeats the purpose of Global Tables. Global Tables is the AWS-managed solution for multi-region active-active replication. A custom Lambda-based replication solution introduces operational overhead, potential gaps during Lambda failures, and ordering issues — all problems that Global Tables solves natively.
