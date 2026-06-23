---
id: "cost-021"
domain: "cost-optimized"
service: "S3"
difficulty: "medium"
type: "single"
options:
  A: "Apply an S3 Lifecycle policy to transition objects to S3 Glacier Instant Retrieval after 30 days and S3 Glacier Deep Archive after 90 days."
  B: "Enable S3 Intelligent-Tiering on the bucket so objects are automatically moved between access tiers."
  C: "Keep all objects in S3 Standard and enable S3 Object Lock to prevent accidental deletion."
  D: "Apply an S3 Lifecycle policy to transition all objects to S3 One Zone-IA after 7 days."
answer: ["B"]
tags: ["s3", "intelligent-tiering", "storage-class", "lifecycle", "cost"]
---

A company stores hundreds of millions of objects in S3 with highly unpredictable access patterns. Some objects are accessed daily for weeks, then not accessed for months, and then suddenly accessed again. The team wants to minimize storage costs without manually managing Lifecycle policies. Which solution is MOST cost-effective?

### Explanation

**B is correct.** S3 Intelligent-Tiering is designed precisely for data with unknown or changing access patterns. It automatically moves objects between a Frequent Access tier (same cost as S3 Standard), an Infrequent Access tier (same cost as S3 Standard-IA), an Archive Instant Access tier, and optionally deep archive tiers—all without retrieval fees when an object is moved back to Frequent Access. There is a small monthly monitoring and automation charge per object, but this is offset by the storage savings for objects that shift to lower tiers. Since access patterns are unpredictable, Intelligent-Tiering removes the need to guess transitions.

**A is wrong** — Lifecycle transitions to Glacier are appropriate when data access patterns are known and data becomes consistently cold after a predictable period. Transitioning objects that may be re-accessed creates expensive Glacier retrieval fees and retrieval delays, making this unsuitable for unpredictable access patterns.

**C is wrong** — S3 Standard is the most expensive storage tier. Object Lock protects against deletion but has no effect on storage costs. This option does not reduce costs at all.

**D is wrong** — S3 One Zone-IA stores data in a single AZ, which reduces durability guarantees. Transitioning after 7 days without knowing access patterns would incur frequent retrieval fees when objects are accessed after transition, potentially exceeding the savings from the lower storage rate.
