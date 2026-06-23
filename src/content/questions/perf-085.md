---
id: "perf-085"
domain: "performant"
service: "Lambda"
difficulty: "hard"
type: "single"
options:
  A: "Lambda SnapStart is supported for all Lambda runtimes including Python, Node.js, and Java"
  B: "Lambda SnapStart takes a snapshot of the initialized execution environment and restores it for new invocations, reducing cold start time for Java functions"
  C: "Lambda SnapStart eliminates cold starts by keeping function instances permanently warm, similar to Provisioned Concurrency"
  D: "Lambda SnapStart is a feature of API Gateway that pre-warms Lambda functions before traffic arrives"
answer: ["B"]
tags: ["lambda", "snapstart", "java", "cold-start", "initialization"]
---

A team runs a Java 21 Lambda function that takes 8 seconds to initialize due to Spring Boot framework startup. They want to reduce cold start latency without paying for Provisioned Concurrency for 24 hours a day. An architect recommends Lambda SnapStart. Which statement ACCURATELY describes how SnapStart works?

### Explanation

**B is correct.** Lambda SnapStart (available for Java 11, Java 17, and Java 21 runtimes on Managed Runtimes) works by taking a snapshot of the fully initialized execution environment (after the init phase completes) and storing it in a cache. When a new execution environment is needed, Lambda restores from the snapshot instead of running initialization code from scratch. This can reduce cold start latency by up to 90% for Java functions with heavy initialization. Unlike Provisioned Concurrency, you pay only for actual invocations — there is no charge for keeping environments warm.

**A is wrong.** Lambda SnapStart is not available for all runtimes. As of its release, SnapStart supports Java runtimes (Java 11, 17, and 21) only. It is not available for Python, Node.js, Ruby, .NET, or custom runtimes. Functions with slow initialization in other runtimes must use Provisioned Concurrency.

**C is wrong.** SnapStart does not keep instances permanently warm — it snapshots the initialized state and restores from it when needed. This is different from Provisioned Concurrency, which keeps a specific number of pre-initialized instances ready at all times. SnapStart reduces the time to restore a new environment but does not guarantee zero cold start in the same way Provisioned Concurrency does.

**D is wrong.** Lambda SnapStart is a Lambda feature, not an API Gateway feature. API Gateway has its own caching (response caching at the stage level), but SnapStart is entirely within the Lambda service and has nothing to do with API Gateway configuration.
