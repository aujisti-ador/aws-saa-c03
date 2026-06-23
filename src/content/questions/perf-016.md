---
id: "perf-016"
domain: "performant"
service: "FSx"
difficulty: "medium"
type: "single"
options:
  A: "Amazon FSx for Lustre integrated with S3."
  B: "Amazon EFS with Max I/O performance mode."
  C: "Amazon EBS io2 volumes with RAID 0."
  D: "Amazon S3 accessed via the AWS SDK."
answer: ["A"]
tags: ["fsx", "lustre", "hpc", "ml", "s3"]
---

A machine learning team stores training datasets in S3 (100 TB). Their training jobs on GPU EC2 instances need to read the data with high throughput via a POSIX file system interface. Which storage solution BEST meets this requirement?

### Explanation

**A is correct.** FSx for Lustre provides a high-performance POSIX file system that natively integrates with S3. It transparently presents S3 objects as files — hot data is cached on Lustre for high-throughput reads (hundreds of GB/s), while cold data stays in S3. ML training jobs can read data using standard file system APIs without modifying their code.

**B is wrong** — EFS provides NFS access but doesn't offer the same throughput as Lustre for HPC/ML workloads and doesn't have native S3 integration.

**C is wrong** — RAID 0 across EBS volumes can increase throughput for a single instance but doesn't scale to 100 TB datasets and can't be shared across multiple training instances.

**D is wrong** — using the SDK for S3 access requires application code changes and doesn't provide a POSIX file system interface that ML frameworks expect.
