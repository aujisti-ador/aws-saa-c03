---
id: "perf-009"
domain: "performant"
service: "CloudFront"
difficulty: "hard"
type: "single"
options:
  A: "Add custom headers and query strings to the CloudFront cache key."
  B: "Reduce the TTL to 0 seconds for all content."
  C: "Forward all headers to the origin."
  D: "Disable CloudFront caching entirely."
answer: ["A"]
tags: ["cloudfront", "cache-key", "performance", "optimization"]
---

A company's API serves different responses based on the `Accept-Language` header. They use CloudFront but notice all users receive the same cached response regardless of language preference. How should a solutions architect fix this?

### Explanation

**A is correct.** By default, CloudFront doesn't include request headers in the cache key. Adding `Accept-Language` to the cache key means CloudFront stores separate cached copies for each language value. Users requesting `en-US` get a different cached response than users requesting `fr-FR`.

**B is wrong** — TTL of 0 would fetch from origin on every request, defeating the purpose of the CDN and increasing origin load.

**C is wrong** — forwarding ALL headers dramatically reduces cache hit ratio because each unique combination of headers creates a separate cache entry. Only forward headers that affect the response.

**D is wrong** — disabling caching entirely eliminates CDN benefits. The correct approach is to configure the cache key correctly.
