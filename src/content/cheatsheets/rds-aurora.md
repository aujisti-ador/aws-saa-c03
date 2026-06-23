---
title: "RDS & Aurora Cheatsheet"
domain: "resilient"
order: 6
summary: "Multi-AZ vs read replicas, Aurora architecture, Serverless, RDS Proxy — database quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| RDS Multi-AZ — number of standby | 1 (or 2 with Multi-AZ DB Cluster) |
| RDS Read Replicas per source | Up to 5 |
| RDS cross-region Read Replicas | Yes (MySQL, PostgreSQL, MariaDB) |
| RDS automated backup retention | 0–35 days (0 disables backups) |
| RDS snapshot retention | Manual — kept until deleted |
| RDS failover time (Multi-AZ) | 60–120 seconds |
| Aurora storage auto-increment | 10 GB increments, up to 128 TB |
| Aurora replicas per cluster | Up to 15 |
| Aurora failover time | Under 30 seconds |
| Aurora Global DB — secondary regions | Up to 5 |
| Aurora Global DB — RPO | Less than 1 second |
| Aurora Global DB — RTO | Less than 1 minute (promote secondary) |
| Aurora Serverless min/max ACUs | 0.5 ACU min, 256 ACU max |
| RDS Proxy connections (keep-alive) | Pooled; no hard limit per proxy |
| RDS max storage (gp2/gp3/io1/io2) | 64 TB |
| Aurora max connections (per ACU) | ~90 connections per ACU |

---

## Multi-AZ vs Read Replica

| Feature | Multi-AZ | Read Replica |
|---|---|---|
| Purpose | High availability and automatic failover | Scalability — offload read traffic |
| Replication | Synchronous (standby always up-to-date) | Asynchronous (slight lag possible) |
| Readable | No (standby is passive, not accessible) | Yes (point your read traffic here) |
| Automatic failover | Yes (automatic promotion on failure) | No (must manually promote; breaks replication) |
| Cross-region | No (same region, different AZ) | Yes (MySQL, PostgreSQL, MariaDB) |
| DB engines | All RDS engines | MySQL, PostgreSQL, MariaDB, Oracle, SQL Server |
| Endpoint changes on failover | No (DNS flips to standby) | New endpoint for promoted replica |
| Cost | Higher (standby is reserved, not used) | Standard instance cost |

**Promote read replica:** Becomes a standalone DB. Original replication chain is broken. New primary.

---

## Aurora vs RDS Comparison

| Feature | Aurora | RDS (non-Aurora) |
|---|---|---|
| Storage | Shared cluster volume; auto-scales 10 GB–128 TB | EBS-attached; provision size manually |
| Replicas | Up to 15 Aurora Replicas (same cluster volume) | Up to 5 Read Replicas (separate EBS) |
| Failover | Under 30 seconds (replica promotion) | 60–120 seconds (DNS update to standby) |
| Replication | Synchronous (shared storage) | Asynchronous (read replicas) |
| Storage replication | 6 copies across 3 AZs | 2 copies in standby AZ (Multi-AZ) |
| Write quorum | 4 of 6 copies required | N/A |
| Read quorum | 3 of 6 copies required | N/A |
| Cost | ~20% more than RDS | Baseline |
| Engines | MySQL (5.7/8.0), PostgreSQL (13+) | MySQL, PostgreSQL, MariaDB, Oracle, SQL Server |
| Backtrack | Yes (rewind to a point in time without restore) | No |
| Storage durability | 6 copies across 3 AZs automatically | 2 copies (Multi-AZ standby) |

---

## Aurora Endpoints

| Endpoint Type | DNS | Routes To | Use Case |
|---|---|---|---|
| Cluster Endpoint (Writer) | `cluster.cluster-xxx.region.rds.amazonaws.com` | Current primary instance | All writes; primary reads |
| Reader Endpoint | `cluster.cluster-ro-xxx.region.rds.amazonaws.com` | Round-robin across read replicas | Distribute read traffic |
| Custom Endpoint | You define | Subset of instances you select | Specific workloads (e.g., analytics on larger instances) |
| Instance Endpoint | `instance.xxx.region.rds.amazonaws.com` | Specific instance | Direct connection; avoid — not failover-aware |

After failover, the **Cluster Endpoint automatically resolves to the new primary**. Do not hard-code instance endpoints.

---

## Aurora Serverless v2

| Feature | Detail |
|---|---|
| Scaling unit | Aurora Capacity Units (ACUs) |
| Scale range | 0.5 to 256 ACUs (configure min and max) |
| Scaling speed | Near-instant (seconds) — fine-grained increments |
| Pause on inactivity | v1: yes (pauses to 0 ACUs). v2: no automatic pause (min 0.5 ACU) |
| Use case | Variable/unpredictable traffic, dev/test, intermittent use |
| Multi-AZ support | Yes (v2) |
| Global DB support | Yes (v2) |

---

## RDS Proxy

| Feature | Detail |
|---|---|
| Purpose | Connection pooling — multiplexes many app connections to fewer DB connections |
| Protocols | MySQL, PostgreSQL, SQL Server |
| Deployment | Fully managed; deployed in VPC |
| IAM authentication | Yes — can require IAM auth, eliminates DB passwords in app code |
| Secrets Manager integration | Yes — stores DB credentials; rotates automatically |
| Failover improvement | Preserves connections during failover (reduces failover time by up to 66%) |
| Best for Lambda | Lambda functions can open many concurrent short-lived connections; proxy pools them |
| Accessibility | Only from within VPC (not publicly accessible) |

---

## RDS Backup & Restore

| Type | Trigger | Retention | Restore Time |
|---|---|---|---|
| Automated backup | Daily during maintenance window | 0–35 days (PITR within window) | Creates new DB instance |
| Manual snapshot | User-initiated | Until you delete it | Creates new DB instance |
| Aurora Backtrack | Built-in, no restore required | Configurable backtrack window (up to 72 hrs) | In-place rewind; same cluster |
| Aurora export to S3 | Manual or automated | In S3 | Parquet files in S3 for analysis |

**PITR (Point-in-Time Recovery):** Restores to any second within the backup retention window. Creates a NEW DB instance — does not overwrite the existing one.

---

## Encryption

- **Encryption at rest:** KMS. Must be enabled at creation. Cannot enable encryption on existing unencrypted DB.
- **Encrypted snapshot from unencrypted DB:** Create snapshot → Copy snapshot with encryption enabled → Restore from encrypted snapshot.
- **Read Replicas:** Must be encrypted if the source is encrypted. Cross-region replicas can use a different KMS key in the target region.
- **Encryption in transit:** SSL/TLS. Force SSL via parameter group (`rds.force_ssl`) or connection string.

---

## Exam Traps

- **Multi-AZ standby is NOT readable** — cannot query it. For reads, use Read Replicas.
- **Read Replica failover is manual** — it does not automatically become primary. Must manually promote.
- **Aurora replicas share the same storage volume** — no storage lag. RDS read replicas have separate EBS, so there can be replication lag.
- **Aurora failover is faster than RDS** — under 30 sec vs 60–120 sec for RDS Multi-AZ.
- **Cluster endpoint automatically points to the new primary** after Aurora failover. Instance endpoints do not.
- **Cannot encrypt an existing unencrypted RDS DB directly.** Must snapshot → copy with encryption → restore.
- **Automated backups are deleted when you delete an RDS instance** (unless you take a final snapshot). Manual snapshots persist.
- **RDS Proxy is VPC-only** — cannot be accessed from the internet.
- **Aurora Serverless v1 can pause to zero.** v2 cannot pause fully (minimum 0.5 ACU) but scales much faster.
- **Aurora Global DB promotes secondary in under 1 minute** — use for DR with near-zero data loss.
- **RDS Multi-AZ DB Cluster** (new feature) has 2 readable standby instances — different from classic Multi-AZ with 1 passive standby.
- **Cross-region Read Replicas use asynchronous replication** — some lag expected. Not suitable for zero-lag failover.
- **Backtrack is not a backup** — it rewinds in-place. If data corruption corrupted the 6 storage copies, backtrack cannot help beyond its window.
