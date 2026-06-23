---
id: "cost-034"
domain: "cost-optimized"
service: "CloudFront"
difficulty: "medium"
type: "single"
options:
  A: "Enable CloudFront origin shield to consolidate origin requests and reduce the volume of requests hitting the S3 origin."
  B: "Switch the CloudFront distribution to Price Class 100 to serve content only from the cheapest edge locations."
  C: "Enable CloudFront Field-Level Encryption to compress responses before delivering them to users."
  D: "Increase the CloudFront TTL to 365 days for all objects so the cache never expires."
answer: ["A"]
tags: ["cloudfront", "origin-shield", "data-transfer", "cost", "cache"]
---

A company streams video content through CloudFront backed by an S3 origin. As the CloudFront distribution scales to dozens of edge locations, the company notices that a large proportion of requests are cache misses that forward to the S3 origin from multiple edge locations simultaneously, increasing S3 request costs and origin data transfer. Which CloudFront feature MOST cost-effectively reduces origin data transfer and request costs?

### Explanation

**A is correct.** CloudFront Origin Shield adds a centralized caching layer between the edge locations and the origin. When multiple edge locations have a cache miss for the same object, they all collapse their requests into a single request to Origin Shield, which then fetches the object from the origin once. This dramatically reduces the number of requests that reach the S3 origin, lowering S3 GET request costs and origin data transfer costs. Origin Shield is particularly valuable for distributions with many edge locations and content that is cacheable.

**B is wrong** — Price Class 100 limits content delivery to the lowest-cost CloudFront edge regions (North America and Europe). This reduces CloudFront's edge data transfer costs but degrades performance for users in other regions (Asia, South America, Australia) by serving content from more distant edges. It does not reduce origin request costs—misses from Price Class 100 edges still forward to the origin.

**C is wrong** — Field-Level Encryption is a security feature that encrypts specific form fields at the edge. It does not compress responses and has no effect on origin data transfer costs.

**D is wrong** — Increasing the TTL to 365 days improves cache hit ratios for static content but is not suitable for all content types, and it prevents content updates from propagating to users without explicit cache invalidation. It also does not help when Origin Shield is the correct solution for multi-edge cache miss collapsing.
