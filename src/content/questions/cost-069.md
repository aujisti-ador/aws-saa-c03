---
id: "cost-069"
domain: "cost-optimized"
service: "CloudFront"
difficulty: "medium"
type: "single"
options:
  A: "Enable S3 Transfer Acceleration on the origin bucket to reduce latency for global users"
  B: "Deploy Amazon CloudFront in front of the S3 bucket to cache content at edge locations and reduce S3 data transfer out costs"
  C: "Enable S3 Cross-Region Replication to multiple Regions to serve users locally"
  D: "Use AWS Global Accelerator to route users to the nearest S3 endpoint"
answer: ["B"]
tags: ["cloudfront", "s3", "data-transfer", "caching", "cost-optimization"]
---

A media streaming company serves video thumbnails, CSS, JavaScript, and marketing images from an Amazon S3 bucket in us-east-1 to approximately 2 million global users daily. S3 outbound data transfer costs $0.09 per GB to the internet and total monthly transfer is 80 TB. The same content is requested repeatedly by many users. The company wants to reduce data transfer costs significantly while also improving global load times. Which solution best achieves both goals?

### Explanation

**B is correct.** Amazon CloudFront caches content at 400+ edge locations globally. Repeated requests for the same objects are served from the edge cache rather than originating from S3. CloudFront-to-internet data transfer rates are lower than S3-to-internet rates (starting at $0.085/GB vs $0.09/GB and decreasing with volume), and more importantly, S3-to-CloudFront origin transfer is free when the CloudFront distribution uses the S3 bucket as an origin within the same Region. High cache hit rates (typical for static assets served to millions of users) dramatically reduce the volume of data fetched from S3 and transferred over the internet. Global edge presence also reduces latency for users worldwide.

**A is wrong** because S3 Transfer Acceleration speeds up uploads and downloads from clients to S3 by routing through CloudFront edge locations — but it costs more per GB than standard S3 transfer, not less. It addresses latency for clients uploading to S3 and improves download throughput but does not reduce costs.

**C is wrong** because CRR multiplies storage costs (80 TB × N Regions) and adds replication fees. While it reduces latency for users near replicated Regions, it does not reduce data transfer costs and actually increases total storage spend significantly. CloudFront caching is more cost-effective for repeated static content.

**D is wrong** because AWS Global Accelerator routes TCP/UDP traffic to the nearest healthy endpoint using AWS's global network backbone. It improves network performance for dynamic (non-cacheable) traffic but does not cache content and does not reduce data transfer volume or per-GB costs. Global Accelerator also charges per accelerator hour plus data transfer fees.
