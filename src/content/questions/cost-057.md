---
id: "cost-057"
domain: "cost-optimized"
service: "S3"
difficulty: "hard"
type: "single"
options:
  A: "Use S3 Intelligent-Tiering for all objects because the per-object monitoring fee is negligible"
  B: "Use S3 Intelligent-Tiering for large objects (over 128 KB) and S3 Standard for small objects; apply manual Lifecycle rules for objects with predictable patterns"
  C: "Apply S3 Standard-IA to all objects immediately regardless of age"
  D: "Use S3 One Zone-IA for all objects to maximize savings regardless of durability requirements"
answer: ["B"]
tags: ["s3", "intelligent-tiering", "lifecycle", "cost-analysis", "storage-classes"]
---

A company operates a data lake with hundreds of millions of objects in Amazon S3. The bucket contains a mix of large analytical datasets (megabytes to gigabytes), small metadata files (under 128 KB), and log files with a known 90-day retention period. A data engineer asks which S3 storage strategy minimizes total cost. The team has analyzed access patterns and found that large analytical datasets have unpredictable access, while log files are never accessed after 30 days. What is the MOST cost-effective approach?

### Explanation

**B is correct.** S3 Intelligent-Tiering is cost-effective only for objects larger than 128 KB with unknown or unpredictable access patterns — small objects may cost more in monitoring fees than they save in tiering. Objects smaller than 128 KB are not eligible for automatic tiering and are stored in the Frequent Access tier at S3 Standard pricing. For log files with a known 30-day lifecycle, a manual Lifecycle rule (e.g., transition to Glacier or delete after 30 days) is more cost-effective than paying the monitoring fee. This hybrid approach optimizes each segment independently.

**A is wrong** because the monitoring fee ($0.0025 per 1,000 objects/month) is NOT negligible at the scale of hundreds of millions of small objects. For a bucket with 500 million objects, the monitoring fee alone would be $1,250/month — potentially exceeding the storage savings for small objects. AWS explicitly advises that Intelligent-Tiering is not beneficial for objects smaller than 128 KB.

**C is wrong** because S3 Standard-IA has a minimum storage duration of 30 days and a minimum object size of 128 KB for billing purposes. Applying it immediately to small objects or short-lived log files results in higher effective cost than S3 Standard due to minimum duration charges and retrieval fees.

**D is wrong** because S3 One Zone-IA stores data in a single AZ, offering only 99.5% availability and losing data if the AZ is destroyed. For a production data lake, this durability trade-off is unacceptable regardless of cost savings.
