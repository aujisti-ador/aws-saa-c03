---
id: "perf-005"
domain: "performant"
service: "EFS"
difficulty: "medium"
type: "single"
options:
  A: "Amazon EBS gp3 volume attached to one EC2 instance with NFS sharing enabled."
  B: "Amazon EFS (Elastic File System) mounted on all EC2 instances."
  C: "Amazon S3 with the instances reading objects via the AWS SDK."
  D: "An EC2 instance configured as a NAS server with attached EBS volumes."
answer: ["B"]
tags: ["efs", "shared-storage", "ec2", "file-system"]
---

A company runs a content management application on a fleet of 20 EC2 instances behind an Auto Scaling group. All instances must read and write to the same shared file system simultaneously. Which storage solution BEST supports this requirement?

### Explanation

**B is correct.** Amazon EFS (Elastic File System) is a managed NFS file system that can be mounted concurrently on thousands of EC2 instances (and Lambda functions) across multiple AZs. It provides shared read/write access with POSIX file system semantics. As the ASG adds instances, they automatically mount the same EFS file system. It scales capacity automatically with no pre-provisioning.

**A is wrong** because EBS volumes can only be attached to one EC2 instance at a time (except for EBS Multi-Attach, which is limited to io1/io2 volumes and specific use cases with clustering software). Standard EBS is not suitable for shared multi-instance access.

**C is wrong** because S3 is an object store, not a file system. While it can be mounted via tools like Mountpoint for S3, it doesn't provide traditional file system semantics (directory locks, consistent metadata, etc.) for a content management application that expects a POSIX file system.

**D is wrong** because a self-managed NAS on EC2 creates a single point of failure and requires manual management, scaling, and HA configuration — far more operational overhead than the managed EFS service.
