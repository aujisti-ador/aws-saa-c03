---
id: "perf-097"
domain: "performant"
service: "EBS"
difficulty: "hard"
type: "single"
options:
  A: "Use an S3 bucket as shared storage with S3 Sync to keep data consistent between instances"
  B: "Attach the io2 volume to both instances and mount it with ext4 filesystem on each"
  C: "Create an EFS filesystem and mount it on both instances for shared file storage"
  D: "Enable EBS Multi-Attach on the io2 volume and ensure all instances use a cluster-aware filesystem"
answer: ["D"]
tags: ["ebs", "multi-attach", "io2", "cluster-filesystem", "shared-storage"]
---

A high-performance computing workload requires two EC2 instances in the same Availability Zone to simultaneously read from and write to the same EBS volume. The application manages its own I/O coordination. Which configuration enables this shared block storage architecture?

### Explanation

**D is correct.** EBS Multi-Attach allows a single io2 (or io1) EBS volume to be attached to up to 16 EC2 instances within the same Availability Zone simultaneously. However, a critical requirement is that the application or filesystem must handle concurrent access correctly — a cluster-aware filesystem (such as GFS2 or OCFS2) or application-level I/O coordination is mandatory. Standard filesystems like ext4 or XFS are designed for single-writer access and can cause data corruption if multiple instances write simultaneously. Multi-Attach is only supported on io2 and io1 volume types.

**A is wrong.** S3 is object storage, not block storage, and cannot be used as a mounted filesystem for direct I/O. S3 Sync is a CLI/SDK tool for synchronizing objects between S3 and local directories — it is not a real-time shared storage solution and does not provide atomic block-level operations needed by the described workload.

**B is wrong.** Simply attaching an io2 volume to both instances and mounting with ext4 would cause immediate data corruption. ext4 is not designed for concurrent multi-instance access — each instance maintains its own in-memory filesystem state (journal, inode tables) that will quickly diverge, leading to filesystem corruption or data loss. A cluster-aware filesystem is mandatory with Multi-Attach.

**C is wrong.** Amazon EFS is a shared file system using the NFS protocol — it is file storage, not block storage. EFS is the correct choice for shared file access, but the question specifically asks about shared block storage (EBS). EFS does not provide the block-level I/O semantics required by block-aware applications.
