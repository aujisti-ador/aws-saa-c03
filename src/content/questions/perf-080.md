---
id: "perf-080"
domain: "performant"
service: "API Gateway"
difficulty: "medium"
type: "single"
options:
  A: "API Gateway REST API, because it supports WebSocket connections for real-time updates"
  B: "API Gateway HTTP API, because it offers lower latency and lower cost for simple proxy use cases"
  C: "API Gateway REST API, because it is required for Lambda Provisioned Concurrency integration"
  D: "API Gateway HTTP API, because it supports API keys and usage plans natively"
answer: ["B"]
tags: ["api-gateway", "rest-api", "http-api", "latency", "cost"]
---

A team is building a simple REST API that proxies requests to Lambda functions. They do not require API keys, usage plans, resource policies, or request/response transformations. The primary requirements are low latency and low cost. Which API Gateway type should the architect choose?

### Explanation

**B is correct.** API Gateway HTTP API is designed for low-latency, low-cost proxy use cases. It offers up to 71% lower cost and significantly lower latency compared to REST API. HTTP API natively supports Lambda proxy integration, JWT authorizers, and CORS configuration. For simple proxy scenarios without advanced features like API keys, usage plans, WAF integration, or request/response transformations, HTTP API is the correct choice.

**A is wrong.** WebSocket APIs are a separate API Gateway type (not REST API) designed for persistent bidirectional connections. This is irrelevant to the described REST proxy scenario.

**C is wrong.** Lambda Provisioned Concurrency works with both HTTP API and REST API. There is no requirement to use REST API to leverage Provisioned Concurrency. The connection between API Gateway type and Provisioned Concurrency does not exist.

**D is wrong.** This statement is factually incorrect. API keys and usage plans are features of API Gateway REST API, not HTTP API. HTTP API does not natively support API key-based usage plans — that is one of the reasons to choose REST API over HTTP API when those features are needed.
