---
id: "cost-042"
domain: "cost-optimized"
service: "S3"
difficulty: "hard"
type: "single"
options:
  A: "Enabling versioning on S3 doubles storage costs because each version is a full copy of the object"
  B: "Versioning only stores the changed blocks (deltas) between versions, similar to EBS snapshots, so storage costs are minimal"
  C: "Each version is stored as a full object; a 4 GB object stored on Day 1 replaced by a 5 GB object on Day 16 results in approximately 6.58 GB-months of billed storage"
  D: "S3 versioning stores all versions but only the current version is billed; previous versions are stored free of charge"
answer: ["C"]
tags: ["s3", "versioning", "storage-cost", "billing", "cost-optimization"]
---

A company plans to enable S3 versioning on a bucket that stores large data files. A cost-conscious architect wants to understand the storage billing impact before enabling versioning. Which statement correctly describes how S3 versioning affects storage costs?

### Explanation

**C is correct.** The AWS S3 FAQ provides a concrete versioning billing example: a **4 GB object** stored at the start of the month that is **replaced by a 5 GB object** midway through results in **"6.581 GB-Month"** of total billed storage — because both the old version (4 GB) and the new version (5 GB) are stored and billed for the portions of the month they exist. Each version of an object is stored as a complete object and billed independently, not as a delta.

**A is wrong** because stating versioning doubles costs is an oversimplification. The actual cost depends on when versions are created and how long they persist. In the FAQ example, two versions totaling 9 GB stored across a month result in ~6.58 GB-months, not 9 GB-months — because the old version only exists for part of the month.

**B is wrong** because S3 does NOT store block-level deltas between versions like EBS snapshots. Each S3 object version is stored in full. For large objects with many versions, this can accumulate significant storage costs — the S3 versioning model is fundamentally different from EBS snapshot incremental storage.

**D is wrong** because all stored versions (current and non-current) are billed at standard storage rates. There is no free storage for non-current versions. This is why S3 lifecycle policies with `NoncurrentVersionExpiration` rules are commonly used to automatically delete old versions and control versioning costs.
