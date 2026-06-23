---
id: "cost-058"
domain: "cost-optimized"
service: "S3"
difficulty: "easy"
type: "single"
options:
  A: "S3 Standard"
  B: "S3 Standard-IA"
  C: "S3 One Zone-IA"
  D: "S3 Glacier Instant Retrieval"
answer: ["C"]
tags: ["s3", "one-zone-ia", "re-creatable", "cost-optimization", "storage-classes"]
---

A company generates daily thumbnail images from user-uploaded photos. The thumbnails are derived from originals stored durably in a separate S3 bucket. Thumbnails are accessed infrequently — typically only when a user views their profile — and if a thumbnail is lost it can be regenerated from the original within minutes. The company wants to store thumbnails as cheaply as possible while maintaining millisecond retrieval when needed. Which S3 storage class is MOST appropriate?

### Explanation

**C is correct.** S3 One Zone-IA stores data in a single Availability Zone, making it approximately 20% cheaper than S3 Standard-IA. It provides millisecond retrieval like Standard-IA but does not replicate data across multiple AZs. This is appropriate for re-creatable data — if the AZ suffers a failure and thumbnails are lost, they can be regenerated from the original photos in the multi-AZ Standard bucket. The infrequent access pattern also matches the Standard-IA billing model (retrieval fee, 30-day minimum).

**A is wrong** because S3 Standard is the most expensive general-purpose storage class and is optimized for frequently accessed data. Thumbnails accessed only when users view profiles are infrequently accessed, making Standard unnecessarily costly.

**B is wrong** because S3 Standard-IA offers the same millisecond retrieval and resilience as Standard at lower cost, but it replicates data across three AZs. For re-creatable objects where multi-AZ durability is not required, One Zone-IA offers the same retrieval speed at approximately 20% lower cost.

**D is wrong** because S3 Glacier Instant Retrieval is designed for archive data accessed once per quarter. While it does offer millisecond retrieval (unlike Glacier Flexible or Deep Archive), it is priced for long-lived archival use and costs more per retrieval request than Standard-IA or One Zone-IA for regularly (if infrequently) accessed data.
