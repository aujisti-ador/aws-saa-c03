---
id: "cost-009"
domain: "cost-optimized"
service: "S3"
difficulty: "medium"
type: "single"
options:
  A: "S3 Intelligent-Tiering"
  B: "S3 Standard with lifecycle rules"
  C: "S3 One Zone-IA"
  D: "S3 Glacier Instant Retrieval"
answer: ["A"]
tags: ["s3", "intelligent-tiering", "cost", "unpredictable"]
---

A company stores millions of objects in S3 but cannot predict which objects will be accessed and when. Some objects are accessed daily, others not for months. They want to minimize storage costs without operational overhead. Which storage class BEST fits this scenario?

### Explanation

**A is correct.** S3 Intelligent-Tiering automatically moves objects between frequent and infrequent access tiers based on actual access patterns. Objects not accessed for 30 days move to IA tier; if accessed again, they move back. The small per-object monitoring fee is offset by storage savings. No lifecycle rules to configure — it's fully automatic.

**B is wrong** — lifecycle rules require you to define transition timing based on object age, which requires knowing the access pattern. Since access is unpredictable, lifecycle rules would either transition objects too early (requiring expensive retrievals) or too late (wasting storage costs).

**C is wrong** — One Zone-IA stores data in a single AZ, reducing durability. It's cheaper but risky for data that can't be reproduced.

**D is wrong** — Glacier Instant Retrieval has a 90-day minimum storage duration and per-GB retrieval fee. If objects are accessed within 90 days, you pay both the minimum duration charge and retrieval fee.
