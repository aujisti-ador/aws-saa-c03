---
id: "perf-004"
domain: "performant"
service: "Lambda"
difficulty: "medium"
type: "single"
options:
  A: "Increase the Lambda function timeout to 15 minutes."
  B: "Increase the Lambda function memory allocation."
  C: "Enable Lambda Reserved Concurrency."
  D: "Use Lambda Provisioned Concurrency for the function."
answer: ["D"]
tags: ["lambda", "cold-start", "provisioned-concurrency", "latency"]
---

A company's API backend uses AWS Lambda with API Gateway. Users intermittently experience high latency on the first request after a period of inactivity. The team wants to eliminate these cold-start delays for their production API. Which solution addresses this?

### Explanation

**D is correct.** Lambda Provisioned Concurrency keeps a specified number of execution environments initialized and ready to respond immediately — effectively eliminating cold starts. The Lambda service pre-warms the specified concurrency level, so requests are handled by already-initialized environments. This is the purpose-built solution for latency-sensitive APIs that can't tolerate cold start delays.

**A is wrong** because Lambda timeout controls how long a function can run before being terminated — it has nothing to do with cold start initialization time.

**B is wrong** because increasing memory also proportionally increases CPU allocation and can reduce initialization time somewhat, but it doesn't eliminate cold starts — a heavily initialized function (e.g., loading large ML models) will still have cold start delays with more memory. Provisioned Concurrency is the explicit solution.

**C is wrong** because Reserved Concurrency sets the maximum number of concurrent executions for a function — it ensures a function always has capacity available and isn't starved by other functions. It doesn't pre-warm execution environments or eliminate cold starts.
