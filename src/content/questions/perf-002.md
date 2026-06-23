---
id: "perf-002"
domain: "performant"
service: "CloudFront"
difficulty: "medium"
type: "single"
options:
  A: "Host the static assets in S3 and enable S3 Transfer Acceleration."
  B: "Deploy the assets to EC2 instances in every region where users are located."
  C: "Place a CloudFront distribution in front of the S3 bucket and use S3 as the origin."
  D: "Use Route 53 geolocation routing to direct users to the nearest S3 bucket."
answer: ["C"]
tags: ["cloudfront", "s3", "cdn", "performance", "global"]
---

A company's global website serves static assets (images, CSS, JavaScript) from Amazon S3 in us-east-1. Users in Asia Pacific and Europe are reporting slow load times. Which solution BEST reduces latency for global users with the LEAST operational overhead?

### Explanation

**C is correct.** CloudFront is a CDN with 450+ edge locations worldwide. When a user requests an asset, CloudFront serves it from the edge location nearest to them, typically dramatically reducing latency. The first request goes to the S3 origin, subsequent requests serve from the edge cache (based on TTL). This is the standard AWS pattern for global static asset delivery with minimal configuration.

**A is wrong** because S3 Transfer Acceleration speeds up file *uploads* to S3 by routing them through CloudFront edge locations to the S3 bucket — it doesn't help with *downloads* to end users.

**B is wrong** because manually deploying to EC2 in multiple regions is expensive and operationally complex. You'd need to manage replication, update assets in every region, and maintain the infrastructure — far more overhead than a CloudFront distribution.

**D is wrong** because geolocation routing sends users to specific DNS endpoints based on location, but it doesn't cache content — each user's request still goes all the way to the S3 bucket in us-east-1 (or a regional bucket if you replicate, which adds its own complexity).
