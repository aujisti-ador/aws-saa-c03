---
id: "perf-078"
domain: "performant"
service: "Lambda"
difficulty: "medium"
type: "single"
options:
  A: "Increase the Lambda function timeout to 15 minutes"
  B: "Deploy the Lambda function inside a VPC with a NAT Gateway"
  C: "Increase the Lambda function memory to reduce initialization time"
  D: "Enable Lambda Provisioned Concurrency for the function"
answer: ["D"]
tags: ["lambda", "provisioned-concurrency", "cold-start", "latency"]
---

A financial services API is backed by an AWS Lambda function written in Java. The function initializes several SDK clients and loads configuration during the initialization phase, causing cold starts that add 3–5 seconds of latency. This cold start latency is unacceptable for real-time trading operations. How should the architect eliminate cold start latency for this function?

### Explanation

**D is correct.** Lambda Provisioned Concurrency pre-initializes a specified number of function instances and keeps them in a ready state. When a request arrives, it is routed to an already-initialized instance, completely eliminating cold start latency. Provisioned Concurrency is the AWS-recommended solution for latency-sensitive Lambda functions where cold starts are unacceptable. It works with any runtime and is especially impactful for runtimes with slow initialization like Java.

**A is wrong.** Increasing the timeout extends how long a function can run before being terminated, but it has no effect on cold start duration or frequency. The timeout setting does not affect initialization time at all.

**B is wrong.** Deploying Lambda inside a VPC can actually increase cold start duration. While AWS improved VPC Lambda initialization with the Hyperplane ENI model, placing a function in a VPC for this reason would worsen the cold start problem, not solve it.

**C is wrong.** Increasing memory does proportionally increase CPU allocation, which can speed up initialization code execution. However, this only reduces cold start duration — it does not eliminate it. A heavy Java initialization loading multiple SDKs may still take several seconds even with maximum memory, and cold starts still occur for new instances.
