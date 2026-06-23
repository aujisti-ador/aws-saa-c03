---
title: "EBS, EFS & FSx Cheatsheet"
domain: "performant"
order: 15
summary: "EBS volume types, EFS performance modes, FSx variants — storage selection quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| EBS max volume size (gp2/gp3/io1/io2) | 16 TiB |
| EBS max volume size (st1/sc1) | 16 TiB |
| EBS gp2 max IOPS | 16,000 IOPS (at 5,334 GiB+) |
| EBS gp3 max IOPS | 16,000 IOPS (independently configurable) |
| EBS io1/io2 max IOPS | 64,000 IOPS (Nitro instances); 32,000 others |
| EBS io2 Block Express max IOPS | 256,000 IOPS |
| EBS gp3 baseline throughput | 125 MiB/s (up to 1,000 MiB/s configurable) |
| EBS gp2 max throughput | 250 MiB/s |
| EBS io1/io2 max throughput | 1,000 MiB/s |
| EBS st1 max throughput | 500 MiB/s |
| EBS sc1 max throughput | 250 MiB/s |
| EBS Multi-Attach max instances | 16 instances (io1/io2 only, same AZ) |
| EBS snapshot incremental | Yes — only changed blocks |
| EFS max file system size | Petabyte scale (unlimited) |
| EFS throughput modes | Bursting or Provisioned |
| EFS max throughput (provisioned) | 1–3,414 MiB/s |
| FSx for Windows max throughput | 2,048 MiB/s |
| FSx for Lustre max throughput | Hundreds of GB/s |
| Instance Store max size | Depends on instance type (up to 60 TB on i3.metal) |

---

## EBS Volume Types

| Type | Category | Max IOPS | Max Throughput | Boot Volume | Use Case |
|---|---|---|---|---|---|
| gp3 | SSD (General Purpose) | 16,000 | 1,000 MiB/s | Yes | Most workloads; replace gp2 |
| gp2 | SSD (General Purpose) | 16,000 | 250 MiB/s | Yes | Legacy workloads |
| io1 | SSD (Provisioned IOPS) | 64,000 | 1,000 MiB/s | Yes | Critical databases, low latency |
| io2 | SSD (Provisioned IOPS) | 64,000 (256K with Block Express) | 1,000 MiB/s | Yes | Mission-critical DBs; more durable than io1 |
| st1 | HDD (Throughput Optimized) | 500 | 500 MiB/s | No | Big data, data warehouses, log processing |
| sc1 | HDD (Cold) | 250 | 250 MiB/s | No | Infrequently accessed, lowest cost HDD |

**HDD volumes (st1/sc1) cannot be boot volumes.**

---

## gp2 vs gp3

| Feature | gp2 | gp3 |
|---|---|---|
| IOPS | 3 IOPS/GiB (100–16,000) — tied to volume size | 3,000 IOPS baseline (up to 16,000) — independent of size |
| Throughput | Up to 250 MiB/s — tied to IOPS | 125 MiB/s baseline (up to 1,000 MiB/s) — configurable |
| Cost | Baseline | ~20% cheaper than gp2 for same size |
| Burst credits | Yes (small volumes burst to 3,000 IOPS) | No burst credits — baseline is always 3,000 IOPS |
| Recommended | No (legacy) | Yes (default for new workloads) |

**Key difference:** gp3 decouples IOPS and throughput from volume size. Pay for only the IOPS and throughput you need.
**gp2 cost trap:** Provisioning a large gp2 volume just to get more IOPS is wasteful — use gp3 instead.

---

## EBS vs EFS vs Instance Store

| Feature | EBS | EFS | Instance Store |
|---|---|---|---|
| Scope | Single AZ; attached to one instance | Multi-AZ regional; thousands of instances | Physical disk on host; single instance |
| Access | One instance (except Multi-Attach io1/io2) | Concurrent multi-instance (NFS) | Single instance |
| Protocol | Block storage | NFS v4.1/4.2 | Block storage |
| OS support | Linux, Windows | Linux only | Linux, Windows |
| Persistence | Survives instance stop/start | Survives instance lifecycle | LOST on stop, hibernate, or termination |
| Performance | Consistent, predictable | Scales with size (bursting) or provisioned | Highest I/O (local NVMe/SSD) |
| Cost | Per GB-month + IOPS | Per GB stored (pay as you grow) | Included in instance price |
| Use case | Databases, boot volumes, persistent storage | Shared file systems, home dirs, CMS | Temp scratch space, caches, HPC buffers |
| Multi-AZ | No (snapshot to another AZ) | Yes (stores data across AZs) | No |
| Snapshot | Yes (to S3) | AWS Backup | No |

---

## FSx Variants

| FSx Variant | Protocol | OS | Integration | Use Case |
|---|---|---|---|---|
| FSx for Windows File Server | SMB (2.0–3.1.1) | Windows (Linux via SMB) | Active Directory, DFS Namespaces | Windows file shares, .NET apps, SQL Server backups, SharePoint |
| FSx for Lustre | Lustre (POSIX) | Linux | S3 (read/write), SageMaker | HPC, ML training, financial modeling, genomics |
| FSx for NetApp ONTAP | NFS, SMB, iSCSI | Linux, Windows | NetApp SnapMirror, FlexClone | Lift-and-shift enterprise storage, mixed OS |
| FSx for OpenZFS | NFS (v3, v4, v4.1, v4.2) | Linux | ZFS snapshots | Linux file systems, ZFS workloads, NFS migration |

---

## FSx for Lustre — S3 Integration

| Feature | Detail |
|---|---|
| Lazy loading | Files in S3 are loaded to Lustre on first access (not pre-loaded) |
| Writeback to S3 | Export modified files back to S3 via data repository task |
| Deployment types | Scratch (temporary; no replication) or Persistent (replicated; HA) |
| Scratch use case | Short-term, high-throughput burst processing |
| Persistent use case | Long-running HPC jobs, multi-day processing |
| POSIX compliance | Yes — suitable for HPC workloads requiring POSIX semantics |

---

## EBS Encryption

| State | Can Encrypt? | How |
|---|---|---|
| Existing unencrypted volume | No — cannot encrypt in-place | Snapshot → copy with encryption → restore to new encrypted volume |
| New volume | Yes — enable encryption at creation | Default encryption can be enabled account-wide |
| Encrypted snapshot | Yes — default when created from encrypted volume | Remains encrypted |
| Cross-account snapshot | Yes — share snapshot + CMK key policy | Recipient account must have access to the KMS key |

**Encryption at rest:** Uses AES-256 via KMS. All data on volume, I/O, and snapshots are encrypted.
**Encryption in transit:** EBS volumes automatically encrypt data in transit between instance and volume (on Nitro instances).
**Account-wide default encryption:** Enable in EC2 console. New volumes are encrypted with specified KMS key by default.

---

## EBS Multi-Attach

| Feature | Detail |
|---|---|
| Supported types | io1 and io2 only |
| Max instances | 16 (must be in the same AZ) |
| File system | Must use cluster-aware file system (e.g., GFS2) — not ext4, xfs |
| Use case | Concurrent write access for clustered applications (Oracle RAC, highly available cluster FS) |
| Limitation | Same AZ only; not cross-AZ |

**Standard EBS cannot be multi-attached** — only Provisioned IOPS (io1/io2). Without cluster-aware FS, data corruption risk.

---

## EFS Performance and Throughput Modes

| Mode | Detail |
|---|---|
| Performance: General Purpose | Default; lowest latency; suitable for most use cases (web servers, CMS) |
| Performance: Max I/O | Higher throughput, slightly higher latency; for parallel workloads (big data, media processing) |
| Throughput: Bursting | Throughput scales with storage size; earns burst credits (like gp2) |
| Throughput: Provisioned | Set throughput independently of storage size (for throughput-heavy, small-data workloads) |
| Throughput: Elastic | Automatically scales throughput up/down; pay per GB transferred (recommended for spiky workloads) |

**EFS storage classes:** Standard (multi-AZ) and Standard-IA (lower cost, retrieval fee). Use lifecycle policy to auto-transition to IA.
**EFS One Zone:** Single AZ — lower cost, lower availability. Good for dev/test.

---

## Storage Decision Guide

| Requirement | Solution |
|---|---|
| Single Linux instance, persistent, high IOPS | io2 (EBS) |
| Single Linux instance, general workload | gp3 (EBS) |
| Multiple Linux instances share same files | EFS |
| Windows file shares with Active Directory | FSx for Windows |
| HPC/ML with S3 data lake | FSx for Lustre |
| Mixed NFS/SMB + iSCSI enterprise storage | FSx for NetApp ONTAP |
| Temporary scratch space, max throughput | Instance Store |
| Cold data, rarely accessed, lowest cost | sc1 (EBS) or S3 Glacier |
| Big data streaming workloads | st1 (EBS) |

---

## Exam Traps

- **gp2 IOPS are tied to volume size** (3 IOPS/GiB). gp3 IOPS are independent of size — never overprovision gp2 just for IOPS.
- **HDD volumes (st1/sc1) cannot be boot volumes.** Only SSD volumes (gp2/gp3/io1/io2) support booting.
- **EBS is AZ-locked.** To move to another AZ, take a snapshot, then create a volume in the target AZ from that snapshot.
- **Instance Store data is permanently lost** on stop, hibernate, or termination — not just termination.
- **EFS only supports Linux** (NFS protocol). Use FSx for Windows for Windows clients.
- **EBS Multi-Attach requires cluster-aware file system.** Using ext4 or xfs with Multi-Attach risks data corruption.
- **Encrypting an existing EBS volume requires snapshot + copy + restore.** Cannot enable encryption on a live volume.
- **EFS General Purpose mode has lower latency** than Max I/O mode. Max I/O trades latency for throughput.
- **FSx for Lustre Scratch has no replication** — data loss if hardware fails. Use Persistent for production.
- **FSx for Windows requires Active Directory** — either AWS Managed AD or self-managed AD.
- **EBS gp3 is ~20% cheaper than gp2** and has better baseline performance. Prefer gp3 for all new workloads.
- **io2 Block Express** offers up to 256,000 IOPS — only available on Nitro-based instances with io2 Block Express volumes.
- **EFS Elastic throughput mode** is the newest and most flexible — automatically scales, no burst credit management.
