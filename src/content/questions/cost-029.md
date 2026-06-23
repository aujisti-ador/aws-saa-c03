---
id: "cost-029"
domain: "cost-optimized"
service: "Lambda"
difficulty: "medium"
type: "single"
options:
  A: "Increase the memory allocation to 3008 MB so functions complete faster, reducing billed duration."
  B: "Switch the Lambda function architecture from x86_64 to arm64 (Graviton2) and tune memory using AWS Lambda Power Tuning."
  C: "Move the Lambda function to a different AWS region with lower Lambda pricing."
  D: "Convert the Lambda function to an ECS Fargate task to gain more control over resource allocation."
answer: ["B"]
tags: ["lambda", "graviton2", "arm64", "memory-tuning", "cost"]
---

A company runs a high-volume Lambda function invoked 50 million times per month. Each invocation currently uses 512 MB of memory and runs for an average of 800 ms on x86_64. The team wants to reduce the per-invocation cost as much as possible. Which combination of changes is MOST likely to achieve the lowest cost?

### Explanation

**B is correct.** AWS Graviton2 (arm64) Lambda functions cost 20% less per GB-second than equivalent x86_64 functions. Many workloads also run faster on Graviton2, further reducing the billed duration. AWS Lambda Power Tuning (an open-source Step Functions state machine) runs the function at multiple memory settings and identifies the memory configuration that minimizes cost or balances cost and performance. Together, switching to arm64 and tuning memory to the optimal setting typically yields the greatest per-invocation cost reduction.

**A is wrong** — Simply increasing memory to the maximum does not guarantee the lowest cost. While the function may run faster with more memory (reducing duration), Lambda charges are based on GB-seconds (memory × duration). Adding memory increases the memory component of the charge. The optimal memory setting depends on how much the duration decreases relative to the memory increase—which is what Lambda Power Tuning quantifies.

**C is wrong** — Lambda pricing varies slightly by region, but the differences are small and moving a function to a different region to chase pricing creates latency, data residency, and operational complexity issues that far outweigh any marginal savings.

**D is wrong** — Converting to Fargate adds significant operational complexity (container images, task definitions, cluster management) and is not inherently cheaper for short, event-driven invocations. Lambda's per-invocation billing model is more cost-effective for intermittent, stateless workloads than Fargate's per-second billing with minimum task startup overhead.
