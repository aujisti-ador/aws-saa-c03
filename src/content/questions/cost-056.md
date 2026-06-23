---
id: "cost-056"
domain: "cost-optimized"
service: "S3"
difficulty: "medium"
type: "single"
options:
  A: "Enable S3 Intelligent-Tiering on all objects to automatically move data between access tiers"
  B: "Create S3 Lifecycle rules to transition objects to S3 Standard-IA after 30 days and to S3 Glacier Flexible Retrieval after 90 days"
  C: "Create S3 Lifecycle rules to transition objects to S3 One Zone-IA after 30 days and delete objects after 90 days"
  D: "Enable S3 Versioning and configure MFA delete to prevent accidental deletion of archived data"
answer: ["B"]
tags: ["s3", "lifecycle", "storage-classes", "glacier", "standard-ia"]
---

A media company stores video production assets in Amazon S3 Standard. Access patterns are well understood: assets are frequently accessed during the first 30 days after upload (post-production), occasionally accessed between 30 and 90 days (review cycles), and rarely accessed after 90 days (archival). The assets must be retained for 7 years and must be retrievable within hours when needed after 90 days. The company wants to minimize storage costs while meeting these access requirements. Which lifecycle policy is MOST cost-effective?

### Explanation

**B is correct.** This lifecycle configuration aligns storage class costs with the observed access pattern. S3 Standard-IA (Infrequent Access) costs approximately 45% less per GB than S3 Standard and is suitable for data accessed once or twice per month — matching the 30–90 day review cycle. S3 Glacier Flexible Retrieval costs approximately 90% less than Standard and supports retrieval within minutes to 12 hours, satisfying the "retrievable within hours" requirement for archival. The 30-day minimum for Standard-IA and 90-day minimum for Glacier are respected in this configuration.

**A is wrong** because S3 Intelligent-Tiering charges a per-object monitoring fee (approximately $0.0025 per 1,000 objects per month) and is most cost-effective when access patterns are unknown or unpredictable. When access patterns are well understood, explicit Lifecycle rules avoid the monitoring fee overhead while achieving equivalent or better tiering.

**C is wrong** for two reasons. S3 One Zone-IA stores data in a single Availability Zone and is intended for re-creatable or secondary data, not production assets that must be retained for 7 years. Additionally, deleting objects after 90 days violates the 7-year retention requirement.

**D is wrong** because S3 Versioning and MFA Delete are data protection features, not storage cost optimization mechanisms. They do not move data to cheaper storage classes and actually increase storage costs by retaining previous versions.
