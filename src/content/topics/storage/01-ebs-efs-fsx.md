---
title: "EBS, EFS & Storage"
order: 0
topicTitle: "EBS, EFS & Storage Services"
topicDomain: "performant"
topicService: "EBS"
topicOrder: 6
topicSummary: "EBS volume types, EFS performance modes, FSx variants, and storage selection criteria."
topicTags: ["ebs", "efs", "fsx", "instance-store", "storage", "snapshots", "multi-attach"]
---

## EBS Volume Types

| Type | Max IOPS | Max Throughput | Max Size | Bootable | Use Case |
|---|---|---|---|---|---|
| gp2 | 16,000 (3 IOPS/GB, burst to 3,000 for <1 TB) | 250 MB/s | 16 TB | Yes | General purpose (legacy) |
| gp3 | 16,000 (3,000 baseline, independent of size) | 1,000 MB/s | 16 TB | Yes | General purpose (preferred, ~20% cheaper than gp2) |
| io1 | 64,000 (50 IOPS/GB ratio) | 1,000 MB/s | 16 TB | Yes | I/O intensive databases (MySQL, Cassandra) |
| io2 Block Express | 256,000 (1,000 IOPS/GB ratio) | 4,000 MB/s | 64 TB | Yes | SAP HANA, largest OLTP databases |
| st1 | 500 (throughput optimized HDD) | 500 MB/s | 16 TB | No | Big data, data warehouses, log processing |
| sc1 | 250 (cold HDD) | 250 MB/s | 16 TB | No | Lowest cost cold storage, infrequent access |

### gp2 vs gp3 — Key Distinction

**gp2:** IOPS are **tied to volume size** (3 IOPS per GB). A 100 GB volume gets 300 IOPS; to reach 3,000 IOPS you need a 1 TB volume. Burst to 3,000 IOPS for volumes under 1 TB using burst credits.

**gp3:** IOPS and throughput are **independently configurable**, regardless of volume size. Baseline of 3,000 IOPS and 125 MB/s included. Can provision up to 16,000 IOPS and 1,000 MB/s separately — paying only for what you configure. **Prefer gp3** for new workloads: same max performance at 20% lower cost.

### io1 vs io2 Block Express

**io1:** Max 64,000 IOPS on Nitro-based instances (32,000 on older). 50:1 IOPS-to-GB ratio.  
**io2 Block Express:** Max 256,000 IOPS. 1,000:1 IOPS-to-GB ratio. Sub-millisecond latency. 99.999% durability (vs 99.8%–99.9% for gp2/gp3/io1). Supports Multi-Attach.

**HDD types (st1/sc1) cannot be used as boot volumes.** They are optimized for sequential access, not random I/O.

---

## EBS Key Behaviors

### AZ Locality
- An EBS volume is **locked to a single Availability Zone**.
- EC2 instance and attached EBS volume must be in the **same AZ**.
- **To move to a different AZ:** create a snapshot → create new volume from snapshot in the target AZ.
- **To move to a different region:** create a snapshot → copy snapshot to target region → create volume.

### EBS Snapshots
- **Incremental:** only changed blocks since last snapshot are saved (first snapshot is full copy).
- Stored in **S3 (AWS-managed)** — you do not see them in your S3 buckets directly.
- Snapshots can be **shared** with other AWS accounts or made public.
- Snapshots encrypted with a **CMK (Customer Managed Key)** cannot be directly shared — the snapshot must be copied with a different key first, or the recipient account must be granted KMS key access.
- **Copy snapshots across regions** to build cross-region DR.

**Fast Snapshot Restore (FSR):**
- Pre-warms snapshot blocks so volumes restored from the snapshot deliver full performance immediately (no first-access latency penalty).
- Enabled per snapshot per AZ.
- Significantly higher cost — use for latency-sensitive restore scenarios.

**EBS Snapshot Archive:**
- Move snapshots to an archive tier (75% cheaper).
- Restore takes 24–72 hours — only for snapshots you rarely need to restore.

**Recycle Bin:**
- Protect snapshots and AMIs from accidental deletion.
- Retention rules from 1 day to 1 year.
- Deleted snapshots go to the Recycle Bin instead of being immediately purged.

### EBS Encryption
- Encrypts **data at rest** and **data in transit** between EC2 and EBS.
- Snapshots of encrypted volumes are encrypted; volumes restored from encrypted snapshots are encrypted.
- **Cannot change encryption status** of an existing volume in place.
- To encrypt an unencrypted volume:
  1. Create a snapshot of the unencrypted volume.
  2. Copy the snapshot — enable encryption during copy.
  3. Create a new encrypted volume from the encrypted snapshot.
  4. Attach new volume; detach old.
- Encryption has **minimal latency impact** (AES-256 handled by hardware on Nitro instances).
- Enable **account-level EBS encryption by default** to automatically encrypt all new volumes.

### Multi-Attach
- Attach **one EBS volume to up to 16 EC2 instances simultaneously**.
- Restricted to **io1 and io2** volume types only.
- All instances and the volume must be in the **same AZ**.
- Instances must be **Nitro-based**.
- Requires a **cluster-aware filesystem** (e.g., GFS2, Oracle OCFS2) that handles concurrent writes — **ext4 and XFS are NOT safe for Multi-Attach** (they are not cluster-aware).
- Use case: high-availability clustered databases or applications needing concurrent access.

---

## Instance Store

- **Physically attached NVMe SSD/HDD** storage on the EC2 host — not a network-attached block device.
- Extremely high IOPS: **millions of IOPS**, sub-millisecond latency.
- Size and type determined by the **EC2 instance type** — cannot be changed independently.

### Persistence Rules (Critical for Exam)

| Event | Data Survives? |
|---|---|
| Instance reboot | Yes |
| Instance stop | No (data lost) |
| Instance terminate | No (data lost) |
| Underlying hardware failure | No (data lost) |

**Ephemeral = stop or terminate destroys data. Reboot is safe.**

- Cannot be **detached and reattached** to another instance.
- Cannot be **snapshotted**.

### Use Cases
- Buffers, caches, scratch space, temporary processing queues.
- Machine learning training scratch space, rendering farms intermediate files.
- High-performance databases where data is replicated externally (e.g., Cassandra, Kafka with external replication).
- **Never use for primary durable data.**

---

## EBS vs Instance Store Comparison

| Dimension | EBS | Instance Store |
|---|---|---|
| Durability | Persistent across stop/start | Lost on stop/terminate/failure |
| IOPS | Up to 256,000 (io2 BE) | Millions |
| Latency | Sub-millisecond (network) | Sub-millisecond (local) |
| Cost | Billed per GB provisioned | Included in instance cost |
| Detach/Reattach | Yes | No |
| Snapshots | Yes | No |
| Best for | Durable primary storage | Ephemeral scratch, maximum speed |

---

## Amazon EFS (Elastic File System)

- **Fully managed NFS (NFSv4.0/4.1)** shared file system.
- **Concurrent access:** multiple EC2 instances across **multiple AZs** can mount the same filesystem simultaneously.
- **Auto-scaling:** grows and shrinks automatically, no provisioning required.
- **Pay per use** (GB stored), not provisioned capacity.
- **Linux only** (POSIX-compliant) — **not supported on Windows**.
- Network port: **NFS port 2049** — security group must allow inbound TCP 2049 from EC2 instances.

### Performance Modes (set at creation, cannot change)

| Mode | Latency | Throughput | Use Case |
|---|---|---|---|
| General Purpose (default) | Low (< 1ms) | Moderate | Web servers, CMS, development |
| Max I/O | Higher (network latency) | Very high, scales to thousands of clients | Big data, media processing, HPC with many EC2 instances |

### Throughput Modes

| Mode | Description | Best For |
|---|---|---|
| Bursting | Throughput scales with storage size (100 MB/s per TB); burst credits | Spiky, variable workloads |
| Provisioned | Fixed throughput provisioned independently of storage size | Known consistent throughput needs |
| Elastic (recommended) | Automatically scales throughput up/down based on actual workload | Unpredictable or variable workloads; simplest to manage |

### Storage Classes

| Class | Cost | Access | Notes |
|---|---|---|---|
| Standard | Higher | Frequent | Multi-AZ, all data actively accessed |
| Standard-IA | ~92% cheaper | Infrequent | Lifecycle policy moves files here automatically |
| One Zone | Lower | Frequent | Single AZ only |
| One Zone-IA | Lowest | Infrequent | Single AZ, lifecycle managed |

**EFS Lifecycle Management:** automatically moves files to IA tier after 7, 14, 30, 60, or 90 days of no access. Transparent to applications.

### EFS Replication
- Replicate EFS to another AZ in the same region or to a different region.
- **RPO and RTO in minutes** — near-real-time async replication.
- Replica is read-only unless a failover is triggered.

### EFS Access Points
- Application-specific entry points enforcing a **POSIX user identity** (UID/GID) and a **root directory**.
- Useful when multiple applications share one EFS but need isolated directory access with specific permissions.

---

## Amazon FSx Variants

### FSx for Windows File Server

| Feature | Detail |
|---|---|
| Protocol | SMB (Server Message Block) |
| Filesystem | NTFS |
| Active Directory | Integrated with Microsoft AD (on-prem or AWS Managed AD) |
| Multi-AZ | Yes (active/standby with automatic failover) |
| Features | Windows ACLs, DFS Namespaces, shadow copies, deduplication |
| Performance | Up to 2 GB/s throughput, millions of IOPS |
| Use cases | Windows workloads, SharePoint, .NET apps, home directories |

Key point: **SMB + AD integration** — the only AWS managed storage that natively integrates with Microsoft Active Directory and supports Windows-specific features (NTFS permissions, shadow copies).

### FSx for Lustre

| Feature | Detail |
|---|---|
| Protocol | Lustre (POSIX-compatible) |
| Target | HPC, machine learning, big data analytics |
| Latency | Sub-millisecond |
| Throughput | Hundreds of GB/s |
| IOPS | Millions |
| S3 Integration | Lazy load from S3 on first access, or pre-load entire dataset; write back to S3 |

**Deployment types:**

| Type | Durability | HA | Use Case |
|---|---|---|---|
| Scratch 1 | No replication | None | Temporary processing, cost-sensitive |
| Scratch 2 | No replication | None | Higher throughput than Scratch 1 |
| Persistent 1 | Replicated in AZ | Yes | Long-running, latency-sensitive |
| Persistent 2 | Replicated in AZ | Yes | Highest performance, SSD-backed |

**Scratch = no HA — data is lost if the underlying storage fails.** Use Persistent for production HPC.

### FSx for NetApp ONTAP

| Feature | Detail |
|---|---|
| Protocols | NFS, SMB, iSCSI (multi-protocol simultaneously) |
| Compatibility | Compatible with on-prem NetApp systems |
| Deployment | Multi-AZ with synchronous replication |
| Features | Snapshots, SnapMirror replication, deduplication, compression, tiering to S3 |
| Auto-scaling | Storage capacity scales automatically |
| Use cases | Lift-and-shift from on-prem NetApp, multi-protocol environments |

Best for organizations with existing NetApp infrastructure needing a seamless cloud extension.

### FSx for OpenZFS

| Feature | Detail |
|---|---|
| Protocol | NFS v3/v4/v4.1/v4.2 |
| Features | ZFS snapshots, cloning (near-instant), data compression |
| Performance | Up to 1 million IOPS, 12.5 GB/s throughput |
| Compatibility | Linux workloads needing ZFS-specific features |
| Use cases | Lift-and-shift from on-prem ZFS, development/test clones |

Key differentiator: **near-instant ZFS clones** — spin up test/dev copies of production data without duplicating storage.

---

## AWS Storage Gateway

Bridge between on-premises applications and AWS cloud storage.

### S3 File Gateway
- Exposes an **NFS or SMB interface** to on-prem servers; data stored as **S3 objects**.
- Local cache on the gateway appliance for frequently accessed files.
- Supports S3 Standard, S3 Standard-IA, S3 Glacier (via lifecycle rules).
- IAM role controls which S3 bucket the gateway writes to.
- Use case: on-prem apps writing files that need to land in S3 for cloud processing.

### FSx File Gateway
- Exposes **SMB interface** on-prem; data stored in **FSx for Windows File Server**.
- Local cache for low-latency access to frequently used files.
- Supports Microsoft AD integration, Windows ACLs.
- Use case: branch offices needing low-latency access to a central FSx for Windows share.

### Volume Gateway
Exposes **iSCSI block storage** interface to on-prem servers.

| Mode | Primary Storage | Backup |
|---|---|---|
| Stored Volumes | On-premises (entire dataset local) | Async snapshots to S3 (EBS snapshots) |
| Cached Volumes | AWS S3 (primary) | Frequently accessed data cached on-prem |

- Stored: low latency for all data (all data on-prem), snapshots in S3 for DR.
- Cached: reduced on-prem storage footprint, full dataset in AWS.

### Tape Gateway
- Presents a **Virtual Tape Library (VTL)** interface (iSCSI) to existing backup software (Veeam, Backup Exec, etc.).
- Virtual tapes stored in **S3**; archived tapes moved to **S3 Glacier / Glacier Deep Archive**.
- Drop-in replacement for physical tape infrastructure — no backup software changes needed.

---

## Storage Selection Decision Tree

| Workload | Recommended Service |
|---|---|
| OLTP database (MySQL, Oracle, PostgreSQL) | EBS io1/io2 |
| General EC2 workloads, boot volumes, app servers | EBS gp3 |
| Big data sequential reads/writes, log processing | EBS st1 |
| Cold data, infrequent access, lowest EBS cost | EBS sc1 |
| Temporary scratch, maximum IOPS, ephemeral | EC2 Instance Store |
| Shared file system, multiple Linux EC2 instances | Amazon EFS |
| Windows shared file system, SMB, AD integration | FSx for Windows File Server |
| HPC, ML training, Lustre, S3-backed scratch | FSx for Lustre |
| Multi-protocol NFS/SMB/iSCSI, NetApp lift-and-shift | FSx for NetApp ONTAP |
| ZFS features, Linux NFS, dev/test cloning | FSx for OpenZFS |
| Objects, static assets, data lake | Amazon S3 |
| On-prem to S3/Glacier bridge (files) | Storage Gateway — S3 File Gateway |
| On-prem to FSx bridge (SMB) | Storage Gateway — FSx File Gateway |
| On-prem block storage backup to AWS | Storage Gateway — Volume Gateway |
| On-prem tape replacement | Storage Gateway — Tape Gateway |

---

## Exam Traps

- **EBS is AZ-locked** — volume and instance must be in the same AZ. EFS is regional (multi-AZ by default). To move EBS across AZs: snapshot and restore in the new AZ.
- **EFS is Linux (POSIX/NFS) only** — it does NOT support Windows. Use FSx for Windows for Windows shared file systems.
- **Instance Store survives reboot but NOT stop or terminate.** This distinction is frequently tested.
- **Multi-Attach requires io1 or io2 AND a cluster-aware filesystem** — ext4 and XFS are not cluster-aware and will cause data corruption.
- **gp2 IOPS are tied to volume size** (3 IOPS/GB); **gp3 IOPS are independent** of size — always prefer gp3 for new volumes unless legacy constraint.
- **Storage Gateway caches frequently accessed data locally** but the primary (authoritative) copy lives in AWS.
- **FSx for Lustre Scratch = no HA** — any underlying hardware failure loses data. Use Persistent deployment for production workloads.
- **EBS snapshot copy is required** to share a CMK-encrypted snapshot with another AWS account — you cannot simply grant permissions to the snapshot if it uses a CMK that the other account cannot access.
- **Encrypting an existing unencrypted EBS volume** requires: snapshot → encrypted copy → restore — there is no in-place encryption toggle.
- **EFS performance mode is set at creation** and cannot be changed — choose Max I/O only if you have thousands of concurrent clients; otherwise General Purpose has lower latency.
- **FSx for NetApp ONTAP** is the only AWS-managed service supporting all three protocols (NFS + SMB + iSCSI) simultaneously on the same filesystem.
- **st1 and sc1 HDD volumes cannot be used as boot volumes** — only SSD types (gp2, gp3, io1, io2) are bootable.
- **io2 Block Express** has 99.999% durability — use when the exam scenario mentions extremely high availability requirements for a database volume.
