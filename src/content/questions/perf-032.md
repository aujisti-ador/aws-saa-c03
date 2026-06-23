---
id: "perf-032"
domain: "performant"
service: "Lambda"
difficulty: "medium"
type: "single"
options:
  A: "Increase the Lambda function memory allocation to maximum (10,240 MB) to eliminate cold starts."
  B: "Enable Lambda Provisioned Concurrency to pre-initialize a set number of execution environments."
  C: "Configure Lambda Reserved Concurrency to guarantee that a set number of concurrent executions are always available."
  D: "Use Lambda SnapStart (for Java) to reduce cold start time by snapshotting the initialized execution environment."
answer: ["B"]
tags: ["lambda", "provisioned-concurrency", "cold-start", "latency"]
---

A company uses an AWS Lambda function as the backend for a user-facing REST API. The function uses a large Python library that takes 4-6 seconds to initialize. Users experience slow response times on the first request after a period of inactivity (cold starts). The function must consistently respond in under 200 ms. Which configuration BEST eliminates cold-start latency for this function?

### Explanation

**B is correct.** Lambda Provisioned Concurrency pre-initializes a specified number of execution environments — including running the initialization code (imports, connections, etc.) — and keeps them warm and ready to serve requests. When a request arrives, it is immediately handled by a pre-warmed environment with no cold start. This is the primary AWS-managed solution for eliminating cold-start latency and is the correct choice for latency-sensitive, user-facing APIs with predictable concurrency needs.

**A is wrong** because increasing memory allocation increases available CPU proportionally and can reduce initialization time for CPU-bound initialization. However, it does not eliminate cold starts — the initialization still runs on the first invocation after an environment is created. For a 4-6 second initialization driven by library loading, maximum memory reduces but does not remove the latency.

**C is wrong** because Reserved Concurrency limits the maximum number of concurrent executions for a function (protecting other functions from being throttled) and guarantees that capacity is reserved. However, it does not pre-warm execution environments. A function with reserved concurrency still experiences cold starts on new invocations that require a new environment.

**D is wrong** because Lambda SnapStart is a feature available for **Java** runtime functions (not Python), which takes a snapshot of the initialized execution environment and restores it on cold starts. Even if the runtime matched, the question specifies a Python function. SnapStart is a valid cold-start mitigation but is runtime-specific.
