---
id: "perf-020"
domain: "performant"
service: "CloudFront"
difficulty: "medium"
type: "single"
options:
  A: "CloudFront Functions, because they execute at the edge with sub-millisecond latency and support request/response manipulation."
  B: "Lambda@Edge, because it supports full Node.js and Python runtimes and can make network calls to external APIs."
  C: "CloudFront Functions, because they run in the viewer request/response phase and can modify headers to implement A/B testing."
  D: "Lambda@Edge, because it executes closer to the viewer and has lower cold-start latency than CloudFront Functions."
answer: ["B"]
tags: ["cloudfront", "lambda-at-edge", "cloudfront-functions", "personalization"]
---

A company wants to personalize CloudFront responses by calling a third-party authentication API to validate JWT tokens and then rewrite URLs based on user subscription tier. The logic runs on every cacheable request and requires making outbound HTTPS calls. Which CloudFront edge compute option BEST meets these requirements?

### Explanation

**B is correct.** Lambda@Edge supports full Node.js and Python runtimes and — critically — can make outbound network calls to external services such as a third-party authentication API. It runs in the viewer request, origin request, origin response, and viewer response phases. For logic that requires network I/O, Lambda@Edge is the only edge compute option available in CloudFront.

**A is wrong** because while CloudFront Functions do offer sub-millisecond execution at all 600+ PoPs, they are explicitly limited in functionality: they cannot make outbound network calls, cannot access the filesystem, and have a 10 ms compute limit. The third-party API call rules out CloudFront Functions.

**C is wrong** for the same reason as A. CloudFront Functions support header manipulation and simple URL rewrites, but the requirement to call an external API cannot be satisfied. A/B testing logic that needs only cookie inspection is a good CloudFront Functions use case; external API calls are not.

**D is wrong** because Lambda@Edge does not execute closer to the viewer than CloudFront Functions — CloudFront Functions run at every CloudFront PoP, while Lambda@Edge runs only at a subset of Regional Edge Caches. CloudFront Functions have lower latency overhead; Lambda@Edge is chosen here for capability, not proximity.
