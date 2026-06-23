---
id: "perf-031"
domain: "performant"
service: "EBS"
difficulty: "hard"
type: "single"
options:
  A: "Attach an io2 volume with Multi-Attach enabled to both EC2 instances in the same Availability Zone."
  B: "Use Amazon EFS to share a common filesystem between the two EC2 instances across Availability Zones."
  C: "Attach a gp3 volume to one EC2 instance and use rsync to replicate data to the second instance's volume."
  D: "Create a shared EBS snapshot and mount it simultaneously on both EC2 instances."
answer: ["A"]
tags: ["ebs", "io2", "multi-attach", "shared-storage"]
---

A company runs a clustered database application on two EC2 instances that requires shared block storage. Both instances must read from and write to the same EBS volume simultaneously, and the application handles its own concurrency control. The instances are in the same Availability Zone. Which solution enables concurrent shared block storage access with the LOWEST latency?

### Explanation

**A is correct.** EBS Multi-Attach allows a single io2 (or io1) volume to be attached to up to 16 EC2 Nitro-based instances within the **same Availability Zone** simultaneously. Both instances can perform reads and writes concurrently. Because the volume is block storage attached locally, latency is in the sub-millisecond range — much lower than network file systems. The application manages write locking, which the question acknowledges ("handles its own concurrency control").

**B is wrong** because Amazon EFS is a network file system (NFS) that operates over the network, adding higher latency (single-digit milliseconds) compared to EBS block storage. EFS is excellent for shared file access but is not block storage and its latency profile does not match "lowest latency" for a clustered database. EFS also provides NFS semantics, not raw block device access required by most clustered databases.

**C is wrong** because rsync replicates files asynchronously between two separate volumes — the instances are not sharing a single volume. This means writes to one instance are not immediately visible to the other (replication lag exists), which defeats the requirement for simultaneous shared storage. It is a data-copying tool, not a shared storage mechanism.

**D is wrong** because EBS snapshots are point-in-time backups stored in S3. Restoring a snapshot creates a new, independent volume. You cannot mount the same snapshot on two instances simultaneously as a live shared volume — each instance gets its own independent copy.
