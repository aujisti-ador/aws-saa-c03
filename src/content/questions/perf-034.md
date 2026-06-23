---
id: "perf-034"
domain: "performant"
service: "API Gateway"
difficulty: "easy"
type: "single"
options:
  A: "Deploy the API as a Regional endpoint and place Amazon CloudFront in front of it with caching enabled."
  B: "Deploy the API as an edge-optimized endpoint, which automatically routes requests through the CloudFront network."
  C: "Enable API Gateway caching at the stage level with a TTL appropriate for the data's freshness requirements."
  D: "Deploy the API as a private endpoint accessible only within the VPC to eliminate public internet latency."
answer: ["C"]
tags: ["api-gateway", "caching", "performance", "ttl"]
---

A company exposes a REST API through Amazon API Gateway that returns product catalog information. The catalog is updated once per hour, but the API receives thousands of identical GET requests per minute from clients worldwide. Backend Lambda invocations are becoming a bottleneck. Which API Gateway feature MOST reduces backend Lambda invocations for repeated identical requests?

### Explanation

**C is correct.** API Gateway built-in response caching stores the response of a method at the stage level. Subsequent identical requests (same resource path and parameters) are served directly from the cache without invoking the backend Lambda function. With a TTL set to match the catalog refresh interval (e.g., 3,600 seconds), the same response is served thousands of times from cache per hour, drastically reducing Lambda invocations and backend load.

**A is wrong** because deploying as a Regional endpoint with CloudFront provides geographic distribution and CloudFront caching, which does reduce origin (API Gateway) requests. However, this adds architectural complexity — CloudFront in front of API Gateway — when the simpler built-in API Gateway caching directly solves the Lambda invocation bottleneck without additional services.

**B is wrong** because an edge-optimized API Gateway endpoint routes requests through CloudFront edge locations to reduce network latency for geographically distributed clients, but it does not cache responses by default. Requests still reach the API Gateway backend and invoke Lambda on every call unless caching is separately enabled.

**D is wrong** because a private endpoint restricts API access to within a VPC, which is a security or network isolation feature. It does not reduce the number of Lambda invocations for repeated requests and does not help global clients access the API.
