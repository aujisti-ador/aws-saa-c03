---
id: "cost-022"
domain: "cost-optimized"
service: "S3"
difficulty: "easy"
type: "single"
options:
  A: "Enable S3 Intelligent-Tiering for all objects."
  B: "Apply a Lifecycle policy transitioning objects to S3 Standard-IA after 30 days and S3 Glacier Deep Archive after 365 days."
  C: "Apply a Lifecycle policy transitioning objects to S3 Glacier Instant Retrieval after 90 days."
  D: "Move all objects immediately to S3 Glacier Deep Archive upon upload."
answer: ["B"]
tags: ["s3", "lifecycle", "glacier", "storage-class", "cost"]
---

A media company uploads large video files to S3 that are actively accessed for the first 30 days after upload, occasionally accessed between 30 and 365 days, and rarely accessed after one year. The company wants the MOST cost-effective storage strategy.

### Explanation

**B is correct.** This Lifecycle policy matches the access pattern precisely. Objects remain in S3 Standard (high-performance, no retrieval fee) during the active 30-day window. After 30 days they transition to S3 Standard-IA, which costs ~60% less than S3 Standard for storage while still allowing millisecond retrieval with a per-GB retrieval fee—suitable for occasional access. After one year they move to S3 Glacier Deep Archive, the cheapest AWS storage tier at ~$0.00099/GB/month, appropriate for the rare-access archival phase.

**A is wrong** — S3 Intelligent-Tiering is best for truly unpredictable access patterns. When the access pattern is well-known and predictable (as described), explicit Lifecycle rules optimize cost more predictably and avoid the per-object monitoring fee of Intelligent-Tiering.

**C is wrong** — Glacier Instant Retrieval after 90 days skips the Standard-IA phase and moves data to archive pricing too quickly for the "occasionally accessed" window between 30-365 days. While Glacier Instant Retrieval offers millisecond access, retrieval fees are higher than Standard-IA, making it less cost-effective for occasional access.

**D is wrong** — Immediately archiving all objects to Glacier Deep Archive makes the first 30 days of active access extremely slow and expensive due to retrieval delays (up to 12 hours) and retrieval fees. This is the wrong class for actively accessed content.
