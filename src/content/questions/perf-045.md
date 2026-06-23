---
id: "perf-045"
domain: "performant"
service: "API Gateway"
difficulty: "medium"
type: "single"
options:
  A: "Enable API Gateway stage-level caching with a cache TTL of 300 seconds and use cache key parameters based on query string variables."
  B: "Place an Amazon CloudFront distribution in front of API Gateway with a custom cache policy that includes the Authorization header in the cache key."
  C: "Increase the Lambda function memory allocation to reduce cold start latency for all API requests."
  D: "Enable API Gateway throttling to reject excess requests at the account limit and return HTTP 429 to clients."
answer: ["A"]
tags: ["api-gateway", "caching", "performance", "ttl", "query-string"]
---

A company has a public REST API built on Amazon API Gateway and AWS Lambda. The API has a product catalogue endpoint that accepts a `category` query string parameter and returns product lists. The data changes at most every 5 minutes. The endpoint receives thousands of requests per second, and the Lambda function and DynamoDB reads are becoming expensive. A solutions architect wants to reduce latency and backend load by caching responses at the API Gateway level, with different cache entries per `category` value. Which configuration achieves this?

### Explanation

**A is correct.** API Gateway stage-level caching stores API responses in an in-memory cache for a configurable TTL. By enabling caching on the stage and setting the TTL to 300 seconds (5 minutes), responses remain cached for the full data freshness window. Cache keys are automatically formed from the method and path, and can be extended to include specific query string parameters — in this case `category`. Different `category` values produce different cache keys, so each category's response is cached and served independently. This directly reduces Lambda invocations and DynamoDB reads, cutting cost and latency.

**B is wrong** because placing CloudFront in front of API Gateway can also provide caching, but including the `Authorization` header in the cache key is a misconfiguration for a public product catalogue that should be the same for all users of the same category. More importantly, for this specific scenario, CloudFront caching introduces additional infrastructure complexity compared to the native API Gateway cache which directly integrates with the stage and cache key settings.

**C is wrong** because increasing Lambda memory reduces cold start duration and improves execution speed, but it does not reduce the number of Lambda invocations. Every request still triggers a Lambda invocation and DynamoDB read; cost and load are not reduced.

**D is wrong** because API Gateway throttling protects against traffic spikes by rejecting requests that exceed a limit — it does not cache responses or reduce backend load for traffic within the limits. Throttling returns HTTP 429 to legitimate users rather than serving them cached data.
