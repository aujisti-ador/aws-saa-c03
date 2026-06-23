---
id: "cost-036"
domain: "cost-optimized"
service: "S3 Glacier"
difficulty: "medium"
type: "single"
options:
  A: "S3 Glacier Flexible Retrieval with Bulk retrieval; retrieved objects are made available within 5–12 hours at the lowest per-GB retrieval price."
  B: "S3 Glacier Flexible Retrieval with Expedited retrieval; retrieved objects are made available within 1–5 minutes at a higher per-GB retrieval price."
  C: "S3 Glacier Deep Archive with Standard retrieval; retrieved objects are made available within 12 hours."
  D: "S3 Glacier Instant Retrieval; millisecond access with no retrieval fee for the Expedited tier."
answer: ["A"]
tags: ["s3-glacier", "retrieval-tiers", "bulk-retrieval", "cost-optimization", "archival"]
---

A legal firm archives completed case documents to Amazon S3 Glacier Flexible Retrieval. Once or twice per year, a large batch of archived documents (several TB) must be retrieved for regulatory audits. The retrieval window for audits is 24 hours, and minimising the per-GB retrieval cost is the top priority. Which Glacier Flexible Retrieval retrieval tier should the firm use for these batch retrievals?

### Explanation

**A is correct.** S3 Glacier Flexible Retrieval offers three retrieval tiers: Expedited (1–5 minutes), Standard (3–5 hours), and Bulk (5–12 hours). Bulk retrieval is the lowest-cost retrieval option for Glacier Flexible Retrieval — it is free in some configurations and significantly cheaper per GB than Standard or Expedited. Since the audit window is 24 hours and Bulk completes within 5–12 hours, it fits comfortably within the window. When cost is the top priority and the time constraint is loose, Bulk is always the correct choice for Glacier Flexible Retrieval.

**B is wrong** because Expedited retrieval (1–5 minutes) is the most expensive retrieval tier for Glacier Flexible Retrieval. It is designed for urgent, time-sensitive retrievals and should only be used when minutes matter. Paying the Expedited premium for a 24-hour audit window is unnecessary and cost-inefficient.

**C is wrong** because S3 Glacier Deep Archive Standard retrieval takes up to 12 hours, which does fit the 24-hour window, but the question specifies the storage class is Glacier Flexible Retrieval, not Deep Archive. Additionally, Deep Archive Standard retrieval costs more per GB than Flexible Retrieval Bulk for a comparable retrieval time.

**D is wrong** because S3 Glacier Instant Retrieval provides millisecond access but is the most expensive Glacier storage tier per GB stored. The "no retrieval fee for Expedited tier" claim in the option is also incorrect — Glacier Instant Retrieval charges a per-GB retrieval fee. This option is optimised for instant access, not cost minimisation.
