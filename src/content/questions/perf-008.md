---
id: "perf-008"
domain: "performant"
service: "S3"
difficulty: "medium"
type: "single"
options:
  A: "Use S3 multipart upload with parallel part uploads."
  B: "Increase the EC2 instance size for more network bandwidth."
  C: "Enable S3 versioning to speed up writes."
  D: "Use S3 Glacier for faster write throughput."
answer: ["A"]
tags: ["s3", "multipart", "performance", "upload"]
---

A company uploads 10 GB video files to S3 from EC2 instances. Uploads are slow and occasionally fail partway through, requiring a complete restart. Which approach MOST improves upload reliability and performance?

### Explanation

**A is correct.** S3 Multipart Upload splits large objects into parts (5 MB–5 GB each) uploaded in parallel. This increases throughput through parallelism and improves reliability because only the failed part needs to be re-uploaded, not the entire file. Multipart upload is required for objects > 5 GB and recommended for objects > 100 MB.

**B is wrong** — larger instances may help but don't address the reliability issue (partial failures). Multipart solves both performance and reliability.

**C is wrong** — versioning tracks object versions, it doesn't affect upload speed.

**D is wrong** — Glacier is an archival storage class with slower retrieval, not faster writes.
