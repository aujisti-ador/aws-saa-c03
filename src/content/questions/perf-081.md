---
id: "perf-081"
domain: "performant"
service: "Lambda"
difficulty: "hard"
type: "single"
options:
  A: "Lambda@Edge function triggered on viewer-request, written in Python"
  B: "CloudFront Function triggered on viewer-request, written in JavaScript"
  C: "Lambda@Edge function triggered on origin-request, written in Node.js"
  D: "CloudFront Function triggered on origin-response, written in JavaScript"
answer: ["B"]
tags: ["lambda-edge", "cloudfront-functions", "edge", "viewer-request", "latency"]
---

A company uses Amazon CloudFront to serve a global web application. They need to implement URL rewriting logic on every single request at the edge — inspecting the request path and rewriting it before it reaches the origin. The logic is simple string manipulation with no external calls, and sub-millisecond execution latency is required. Which solution meets these requirements?

### Explanation

**B is correct.** CloudFront Functions are designed for lightweight, high-frequency viewer-facing processing at the edge. They execute in under 1 millisecond, run on every CloudFront PoP, and are written in JavaScript (a subset of ECMAScript 5.1). Viewer-request is the correct event trigger for URL rewriting before the request proceeds further. CloudFront Functions are significantly cheaper than Lambda@Edge and are the correct choice for simple, high-volume edge logic with no external dependencies.

**A is wrong.** Lambda@Edge supports Python, but only for origin-facing events (origin-request and origin-response). Lambda@Edge viewer-request and viewer-response events support only Node.js. Additionally, Lambda@Edge adds milliseconds of latency (not sub-millisecond) and is more expensive — it's designed for complex logic requiring full Lambda capabilities, not simple string manipulation.

**C is wrong.** Using origin-request means the rewrite logic runs only when the request is a cache miss (not served from cache). For URL rewriting that must happen on every single request — including cache hits — origin-request is not appropriate. Viewer-request runs on every request regardless of cache state.

**D is wrong.** Origin-response fires after the origin has already responded to CloudFront — this is too late to rewrite the request URL. Response events are for modifying response headers or body, not for request URL manipulation.
