---
id: "cost-062"
domain: "cost-optimized"
service: "S3"
difficulty: "hard"
type: "single"
options:
  A: "Enable S3 Cross-Region Replication from us-east-1 to eu-west-1 to serve European users locally"
  B: "Disable CRR because the replication data transfer fee from us-east-1 to eu-west-1 may outweigh the read performance benefit for infrequently accessed data"
  C: "Enable CRR and configure S3 Lifecycle rules in the destination bucket to immediately move replicated objects to Glacier"
  D: "Use S3 Same-Region Replication instead to avoid cross-region data transfer fees"
answer: ["B"]
tags: ["s3", "crr", "cross-region-replication", "data-transfer", "cost-analysis"]
---

A startup stores user profile images (average 50 KB each, 10 million objects) in Amazon S3 in us-east-1. A solutions architect proposes enabling Cross-Region Replication (CRR) to eu-west-1 to serve European users with lower latency. The images are accessed on average once per month per user. The CRR replication data transfer rate from us-east-1 to eu-west-1 is $0.02 per GB. The storage cost for 10 million × 50 KB objects in the EU would be approximately $25/month. The architect is asked to evaluate whether CRR is cost-justified. What is the MOST accurate assessment?

### Explanation

**B is correct.** A cost analysis reveals: 10 million objects × 50 KB = 500 GB total dataset. CRR replication transfer: 500 GB × $0.02 = $10 one-time for initial replication (plus ongoing for new objects). EU storage: ~$25/month. However, S3 data transfer out to the internet from either Region is charged at approximately $0.09/GB — this fee applies regardless of CRR. The primary benefit of CRR here would be latency reduction, not cost reduction. For objects accessed once per month (infrequently), the latency improvement may not justify $25+/month in additional storage costs. CloudFront would be a more cost-effective latency solution. The architect should scrutinize the cost-benefit before recommending CRR.

**A is wrong** because recommending CRR without cost analysis ignores the additional storage cost in the EU Region and the ongoing replication transfer fees for new uploads. For infrequently accessed small objects, CRR may not be cost-justified.

**C is wrong** because moving replicated objects to Glacier in the destination bucket defeats the purpose of CRR for low-latency access. Glacier retrieval is not real-time and is unsuitable for serving profile images to users.

**D is wrong** because Same-Region Replication (SRR) replicates within the same Region — data stays in us-east-1 in this case. SRR is useful for cross-account replication or log aggregation within a Region, but it would not address European user latency since data would remain in us-east-1.
