---
id: "perf-098"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Amazon EFS with Provisioned Throughput mode for consistent high-speed access"
  B: "EBS io2 volume with 64,000 IOPS for maximum sustained throughput"
  C: "EC2 Instance Store (NVMe SSD), which provides the highest I/O performance but is ephemeral"
  D: "EBS gp3 volume with maximum IOPS and throughput settings"
answer: ["C"]
tags: ["ec2", "instance-store", "ephemeral", "scratch", "high-performance"]
---

A machine learning training job processes a large dataset by reading and writing intermediate feature engineering files. The files are regenerated at the start of each job run and do not need to persist after the job completes. The team needs the highest possible I/O throughput for the scratch workspace. Which storage option provides the BEST performance for this use case?

### Explanation

**C is correct.** EC2 Instance Store provides temporary block storage physically attached to the host computer, using NVMe SSDs that deliver millions of IOPS and throughput up to tens of GB/s — significantly faster than any EBS volume type. Because the data is scratch space that is regenerated each job run, the ephemeral nature of Instance Store (data is lost when the instance stops, terminates, or hibernates) is not a concern. Instance Store is the AWS recommendation for high-performance temporary storage like caches, buffers, and scratch workspaces.

**A is wrong.** Amazon EFS is a shared network filesystem using the NFS protocol. NFS adds network latency and protocol overhead compared to locally attached storage. EFS Provisioned Throughput supports up to GB/s throughput but is more expensive than Instance Store and significantly slower for random I/O. EFS is appropriate for shared access across multiple instances, not single-instance maximum-throughput scratch storage.

**B is wrong.** EBS io2 volumes support up to 64,000 IOPS (256,000 on io2 Block Express) and are designed for persistent databases. io2 is more expensive than gp3 and still delivers lower throughput than Instance Store NVMe SSDs. For ephemeral scratch storage, paying for io2 provisioned IOPS is wasteful.

**D is wrong.** EBS gp3 volumes support up to 16,000 IOPS and 1,000 MB/s throughput. While suitable for many workloads, Instance Store NVMe SSDs (available on compute-optimized and storage-optimized instance types) can deliver 10–100x higher IOPS and throughput. When persistence is not needed, Instance Store outperforms EBS every time.
