---
id: "perf-044"
domain: "performant"
service: "FSx for Lustre"
difficulty: "medium"
type: "single"
options:
  A: "Mount an Amazon EFS file system with Max I/O performance mode on all compute nodes."
  B: "Attach provisioned IOPS EBS volumes (io2) to each EC2 instance and stripe them using RAID 0."
  C: "Deploy Amazon FSx for Lustre linked to an S3 bucket and mount it across all HPC compute nodes."
  D: "Use S3 with byte-range fetch parallelism to distribute model reads across compute nodes."
answer: ["C"]
tags: ["fsx-lustre", "hpc", "high-performance-computing", "parallel-filesystem", "ml-training"]
---

A genomics research company runs large-scale machine learning training jobs on a fleet of 500 EC2 GPU instances. Training datasets are stored in Amazon S3 and total 200 TB. The jobs require a shared, POSIX-compliant parallel file system that can deliver hundreds of gigabytes per second of aggregate throughput with sub-millisecond latency across all 500 nodes simultaneously. Which storage solution meets these requirements?

### Explanation

**C is correct.** Amazon FSx for Lustre is a fully managed high-performance parallel file system built on the open-source Lustre file system. It is purpose-built for HPC and ML workloads requiring massive aggregate throughput. FSx for Lustre can deliver hundreds of GB/s of throughput and millions of IOPS, supports concurrent access from thousands of EC2 instances simultaneously over a POSIX interface (NFS/Lustre mounts), and integrates natively with Amazon S3 — files are lazily loaded from S3 on first access and can be exported back to S3 after training. It is the canonical AWS solution for HPC parallel storage.

**A is wrong** because Amazon EFS with Max I/O performance mode is designed for highly concurrent workloads but delivers throughput measured in tens of GB/s at best — far below the hundreds of GB/s required for 500 GPU instances in parallel. EFS Max I/O also introduces higher per-operation latency, which impacts training throughput.

**B is wrong** because EBS volumes are instance-local block storage. While RAID 0 stripes can increase single-instance throughput, EBS volumes cannot be shared across multiple EC2 instances. Each node would have its own isolated storage — there is no shared file system. This makes EBS RAID fundamentally incompatible with a shared dataset across 500 nodes.

**D is wrong** because S3 with byte-range fetch parallelism is an application-layer technique, not a shared file system. It requires custom application code to implement parallel reads, does not provide a POSIX interface, cannot be mounted, and introduces S3 API request latency rather than the sub-millisecond file system access required.
