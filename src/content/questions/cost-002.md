---
id: "cost-002"
domain: "cost-optimized"
service: "S3"
difficulty: "medium"
type: "single"
options:
  A: "Manually review objects monthly and move old ones to Glacier."
  B: "Configure S3 Intelligent-Tiering for all objects."
  C: "Create S3 lifecycle rules to transition objects to S3-IA after 30 days, then Glacier after 90 days."
  D: "Replicate all objects to a cheaper region using S3 Cross-Region Replication."
answer: ["C"]
tags: ["s3", "lifecycle", "cost", "tiering"]
---

A company stores log files in Amazon S3. Logs are frequently accessed for the first 30 days, occasionally accessed for the next 60 days, and rarely accessed after 90 days. The company wants to minimize storage costs automatically. Which solution achieves this?

### Explanation

**C is correct.** S3 lifecycle policies automatically transition objects between storage classes based on object age — no manual intervention, no per-object monitoring cost. Moving to Standard-IA after 30 days reduces the storage rate for occasionally accessed data. Moving to Glacier after 90 days (30 + 60) reduces costs by ~80% for rarely accessed archives. This exactly matches the access pattern described.

**A is wrong** because manual monthly review is not automated, is error-prone, and requires human labor. For thousands of log files, this doesn't scale.

**B is wrong** because S3 Intelligent-Tiering is best when access patterns are *unpredictable* — it monitors objects and moves them between frequent and infrequent access tiers automatically. For *predictable* patterns (30 days frequent, 60 days occasional, then archive), a lifecycle rule is simpler and doesn't incur the per-object monitoring fee that Intelligent-Tiering charges.

**D is wrong** because Cross-Region Replication creates *copies* of objects in another region — it doesn't reduce costs for the source objects and actually doubles storage cost. It's used for compliance (geographic redundancy) or latency, not cost optimization of the primary storage.
