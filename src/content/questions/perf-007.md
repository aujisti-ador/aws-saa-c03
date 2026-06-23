---
id: "perf-007"
domain: "performant"
service: "API Gateway"
difficulty: "medium"
type: "single"
options:
  A: "Enable API Gateway caching with an appropriate TTL."
  B: "Switch from REST API to HTTP API — it has lower latency and costs."
  C: "Enable payload compression on the API Gateway."
  D: "Move the Lambda functions to a larger memory configuration."
answer: ["A"]
tags: ["api-gateway", "caching", "performance", "lambda"]
---

A company's REST API built on API Gateway and Lambda serves GET requests for product data. The same product data is requested thousands of times per minute, but the data only changes every hour. Users are experiencing high latency. Which solution MOST reduces latency and Lambda invocations?

### Explanation

**A is correct.** API Gateway has a built-in caching layer that stores responses for a configurable TTL (5 minutes to 1 hour). When the same request comes in within the cache TTL, API Gateway returns the cached response without invoking the Lambda function. This simultaneously reduces latency (cache response is much faster than Lambda invocation) and reduces Lambda invocations (and thus cost). With data that changes hourly, a 60-minute TTL cache hit rate would be very high.

**B is wrong** because HTTP APIs have lower latency than REST APIs for uncached requests, but they don't have built-in response caching — you'd need to implement caching at the application level. For this scenario, caching is more impactful than switching API types.

**C is wrong** because payload compression (gzip) reduces the size of responses transferred over the network, reducing bandwidth. It doesn't reduce Lambda invocations or the time Lambda takes to execute — it addresses response size, not response latency from repeated computation.

**D is wrong** because increasing Lambda memory would speed up individual function executions (more CPU allocation) but wouldn't reduce the number of invocations. The real problem is that Lambda is being invoked thousands of times for the same data unnecessarily.
