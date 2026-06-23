---
title: "RDS & Aurora"
order: 0
topicTitle: "RDS & Aurora"
topicDomain: "resilient"
topicService: "RDS"
topicOrder: 7
topicSummary: "RDS engines, Multi-AZ, read replicas, Aurora architecture, Aurora Serverless, and migration patterns."
topicTags: ["rds", "aurora", "multi-az", "read-replicas", "failover", "postgresql", "mysql"]
---

## RDS Overview

Amazon RDS (Relational Database Service) is a managed relational database service. AWS handles provisioning, patching, backups, and failover. You do NOT get OS access (use RDS Custom for that).

### Supported Engines

| Engine | Notes |
|---|---|
| MySQL | Most common, up to 5 read replicas (RDS), up to 15 (Aurora MySQL) |
| PostgreSQL | Feature-rich, up to 5 read replicas (RDS), up to 15 (Aurora PostgreSQL) |
| MariaDB | MySQL-compatible fork, supported by RDS Proxy |
| Oracle | License-included or BYOL, Multi-AZ supported, BYOL limits cross-region replicas |
| SQL Server | License-included or BYOL, supported by RDS Proxy, Multi-AZ with Always On |
| Db2 | Newest addition, license-included or BYOL |

**EXAM TRAP:** DynamoDB is NOT an RDS engine. RDS is strictly relational/SQL. NoSQL = DynamoDB.

---

## RDS Multi-AZ (High Availability)

Multi-AZ creates a **standby instance** in a different Availability Zone. It is a **disaster recovery** feature, NOT a performance feature.

### How It Works

- **Synchronous replication** from primary to standby (every write is replicated before acknowledged)
- Standby is in a **different AZ**, same region
- **One DNS endpoint** — application always points to the same endpoint; AWS updates DNS on failover
- **Automatic failover** when primary fails: DNS updated to standby in **1–2 minutes**
- Failover triggers: AZ outage, primary instance failure, manual reboot with failover, DB class change, storage type modification, OS patching

### Critical Facts

| Feature | Multi-AZ |
|---|---|
| Replication type | Synchronous |
| Standby readable? | **NO** — standby is a failover target only |
| Failover time | 1–2 minutes |
| Regions | Single region (primary + standby in different AZs) |
| Performance impact | Slight write latency (sync replication overhead) |
| Cost | ~2x single instance (standby runs at all times) |
| Purpose | **HA / DR only** |

**EXAM TRAP:** The standby in Multi-AZ is NOT readable. You cannot query it. If you need a readable copy, use a Read Replica.

**EXAM TRAP:** Multi-AZ does NOT improve read performance. It is purely for failover.

---

## RDS Read Replicas (Read Scaling)

Read Replicas are **readable copies** of the primary database, used to offload read traffic.

### How It Works

- **Asynchronous replication** — slight lag possible (eventually consistent)
- **Separate DNS endpoint** — application must be configured to use the replica endpoint for reads
- Up to **5 read replicas** per RDS instance (up to **15 for Aurora**)
- Can be **cross-region** (cross-region data transfer fees apply)
- Can be **promoted** to standalone DB — breaks replication permanently
- Read replicas can themselves have read replicas (chaining)

### Use Cases

- Reporting / analytics workloads that would slow down the primary
- Read-heavy applications (dashboards, search)
- Business intelligence queries
- Disaster recovery (promote cross-region replica to standalone DB)

| Feature | Read Replica |
|---|---|
| Replication type | Asynchronous |
| Readable? | **YES** — that is the entire point |
| Automatic failover | No — must manually promote |
| Regions | Same-region or cross-region |
| Endpoint | **Different DNS endpoint** per replica |
| Cost | Cross-region: data transfer fees apply; same-region: replication is free |
| Purpose | **Read scaling / reporting** |

**EXAM TRAP:** Read Replicas have their own DNS endpoint. The application must explicitly use the replica endpoint to route reads there. Multi-AZ does NOT use a separate endpoint.

---

## Multi-AZ vs Read Replica — Full Comparison

| Attribute | Multi-AZ | Read Replica |
|---|---|---|
| Purpose | High Availability / DR | Read scaling / Reporting |
| Replication | **Synchronous** | **Asynchronous** |
| Readable? | **No** (standby only) | **Yes** |
| Automatic failover | Yes (1–2 min) | No (manual promote) |
| Number of copies | 1 standby | Up to 5 (RDS) / 15 (Aurora) |
| Cross-region | No (same region, diff AZ) | **Yes** |
| Same endpoint? | Yes (DNS flips on failover) | No (separate endpoint) |
| Performance boost? | No | Yes (read offload) |
| Data sync guarantee | Always in sync | May have replication lag |

---

## RDS Storage

### Storage Types

| Type | IOPS | Use Case |
|---|---|---|
| gp2 (General Purpose SSD) | Baseline 3 IOPS/GB, burst to 3,000 | Default, most workloads |
| gp3 (General Purpose SSD v2) | Baseline 3,000 IOPS, configurable up to 16,000 | More cost-effective than gp2 |
| io1 (Provisioned IOPS SSD) | Up to 256,000 IOPS (engine-dependent limits) | High I/O, latency-sensitive workloads |
| Magnetic (deprecated) | Low IOPS | Legacy only — avoid |

### Storage Auto Scaling

- Enable **RDS Storage Auto Scaling** to automatically increase storage when running low
- Set a **Maximum Storage Threshold** (e.g., 1 TB cap)
- Auto-scales when: free storage < 10% for 5+ minutes AND 6 hours have passed since last scaling
- **Zero downtime** for gp2/gp3/io1 storage classes
- Supports MySQL, PostgreSQL, MariaDB, Oracle, SQL Server

**EXAM TRAP:** Storage can only **increase**, never decrease. Once you scale up storage, you cannot scale it back down.

---

## RDS Encryption

### Encryption at Rest

- Uses **AWS KMS** (AES-256)
- Must be enabled **at creation time** — cannot enable encryption on an existing unencrypted DB
- Encrypted read replicas from an encrypted primary; unencrypted replicas from an unencrypted primary
- Automated backups and snapshots inherit the same encryption state

### How to Encrypt an Existing Unencrypted DB

1. Take a **snapshot** of the unencrypted DB
2. **Copy the snapshot** with encryption enabled (select a KMS key during copy)
3. **Restore** from the encrypted snapshot to create a new encrypted DB instance
4. Update application connection strings to point to the new DB
5. Delete the old unencrypted DB

**EXAM TRAP:** You CANNOT enable encryption on an existing RDS instance in-place. The snapshot copy + restore workflow is the only supported path.

### Cross-Account Encrypted Snapshot Sharing

- Can share encrypted snapshots cross-account
- Must share the **KMS key** with the target account
- Target account must have `kms:Decrypt` permissions on the KMS key

### Encryption in Transit

- SSL/TLS certificates provided by AWS
- Enforce SSL via DB parameter groups (e.g., `rds.force_ssl=1` for PostgreSQL, `require_secure_transport=ON` for MySQL)

---

## RDS Automated Backups and Snapshots

### Automated Backups

| Feature | Value |
|---|---|
| Retention period | 1–35 days (default 7 days) |
| Point-in-time restore | Any second within the retention window |
| Storage | Free S3 storage equal to DB size |
| Granularity | Transaction logs backed up every 5 minutes |
| Availability after DB deletion | **NOT available** — deleted with the DB |
| Backup window | Configurable daily maintenance window |

### Manual Snapshots

| Feature | Value |
|---|---|
| Retention | **Persist indefinitely** (until manually deleted) |
| Cross-region copy | Yes |
| Cross-account share | Yes (can make public — use caution with sensitive data) |
| Availability after DB deletion | **Yes** — survive DB deletion |
| Restore method | Creates a new DB instance |

**EXAM TRAP:** If you need a backup that survives DB deletion, take a **manual snapshot** before deleting. Automated backups are purged when the DB instance is deleted.

---

## RDS Proxy

RDS Proxy sits between your application and RDS/Aurora, pooling and sharing database connections.

### Why It Matters

| Problem | RDS Proxy Solution |
|---|---|
| Lambda creates a new DB connection per invocation → connection exhaustion | Proxy pools connections; Lambda connects to proxy, not DB directly |
| DB failover disrupts application connections | Proxy maintains connections; reduces failover impact by ~66% |
| Managing DB credentials in application code | Proxy integrates with **Secrets Manager** for automatic credential rotation |
| IAM authentication to the DB | Proxy handles IAM → DB credential translation |

### Key Facts

- Runs **inside your VPC** (no public access)
- Supported engines: **MySQL, PostgreSQL, MariaDB, SQL Server** (not Oracle, not Db2)
- Uses **IAM authentication** at the proxy layer; proxy connects to DB via Secrets Manager credentials
- **Reduces failover time by ~66%** — proxy keeps connections alive during failover, routes to new primary
- Enforces **minimum connections** to DB regardless of application load spikes
- Use with **Lambda + RDS** — this is the #1 exam scenario for RDS Proxy

**EXAM TRAP:** If a question involves Lambda functions connecting to RDS, the answer almost always includes **RDS Proxy** to prevent TooManyConnections errors.

---

## Aurora Architecture

Aurora is AWS's proprietary cloud-native relational DB compatible with MySQL and PostgreSQL. Its architecture is fundamentally different from standard RDS.

### Shared Distributed Storage Layer

- Storage is **separate from compute** — all instances share the same underlying storage volume
- **6 copies** of data across **3 AZs** (2 copies per AZ)
- **4 copies out of 6 needed for writes** — tolerates loss of 2 copies and still writes
- **3 copies out of 6 needed for reads** — tolerates loss of 3 copies and still reads
- Storage **auto-grows in 10 GB increments** from 10 GB up to **128 TB**
- Self-healing: data blocks scanned and repaired automatically
- WAL (Write-Ahead Log) stored in the **storage layer itself**, not in the compute instance

### Aurora Endpoints

| Endpoint Type | Points To | Use Case |
|---|---|---|
| **Cluster endpoint** (Writer) | The current primary (writer) instance | All write operations |
| **Reader endpoint** | Load-balanced across all read replicas | Read operations |
| **Custom endpoint** | A user-defined subset of instances | Analytical queries on high-memory instances |
| **Instance endpoint** | A specific individual instance | Direct access, debugging |

**EXAM TRAP:** Always use the Cluster endpoint for writes and Reader endpoint for reads. Hardcoding instance endpoints breaks if that instance is replaced.

### Aurora vs RDS Comparison

| Metric | Aurora | Standard RDS |
|---|---|---|
| Throughput | Up to 5x MySQL, 3x PostgreSQL | Baseline |
| Read replicas | Up to 15 | Up to 5 |
| Storage max | 128 TB | 64 TB (most engines) |
| Replication lag | Milliseconds (shared storage) | Seconds (async) |
| Storage copies | 6 across 3 AZs | 1 (Multi-AZ adds 1 standby) |
| Failover time | ~30 seconds | 1–2 minutes |

---

## Aurora Read Replicas

- Up to **15 read replicas** (vs 5 for standard RDS)
- All replicas **share the same underlying storage** — no data copying needed
- **Near-zero replication lag** (milliseconds, not seconds)
- **Failover priority**: set priority 0–15 on each replica; Aurora promotes the highest-priority replica on primary failure
- **Promotion time**: ~30 seconds (vs 1–2 minutes for RDS Multi-AZ)
- Reader endpoint automatically load-balances across all available replicas

---

## Aurora Global Database

Used for globally distributed applications requiring low-latency reads worldwide and strict DR requirements.

### Architecture

- **1 primary region** (read + write)
- Up to **5 secondary regions** (read only), each can have up to 16 read replicas
- Replication lag: **< 1 second** (uses dedicated replication infrastructure, not the DB engine)
- **Promote secondary region** in **< 1 minute** if primary region fails

### DR Metrics

| Metric | Value |
|---|---|
| RPO (Recovery Point Objective) | < 1 second |
| RTO (Recovery Time Objective) | < 1 minute |
| Replication lag | Typically < 1 second |
| Secondary regions | Up to 5 |
| Read replicas per secondary | Up to 16 |

### Use Cases

- Global applications needing low-latency reads from multiple continents
- DR with strict RTO/RPO requirements
- Compliance: keep data local in specific regions while serving globally

**EXAM TRAP:** Aurora Global Database is for **cross-region** scenarios. For same-region HA, use Aurora with Multi-AZ (primary + replicas in 3 AZs). Do not confuse with Aurora Multi-Master.

---

## Aurora Serverless

### v1 vs v2 Comparison

| Feature | Aurora Serverless v1 | Aurora Serverless v2 |
|---|---|---|
| Scaling unit | ACUs (Aurora Capacity Units) | ACUs in **0.5 increments** |
| Scaling speed | Minutes | **Instantaneous** |
| Cold start | **Yes — ~30 seconds** when paused | **No cold start** |
| Pause / resume | Yes (after configurable idle time) | No (does not pause) |
| Read replicas | No | **Yes** |
| Multi-AZ support | Limited | Full |
| Recommendation | Legacy / dev-test only | **Recommended for all variable workloads** |
| Best for | Very intermittent (hours between requests) | Variable, unpredictable workloads |

**EXAM TRAP:** Aurora Serverless v1 is NOT recommended for production due to cold start latency (~30s). Use **v2** for variable production workloads.

**EXAM TRAP:** Aurora Serverless v2 can coexist with provisioned instances in the same cluster — for example, a provisioned writer with serverless readers.

---

## Aurora Multi-Master

- All instances can both read **and write**
- Continuous availability — if one writer fails, another takes over immediately (zero failover delay)
- Complex conflict resolution required at the application layer
- **Rarely tested on SAA-C03** — treat as a distractor; use Aurora Global Database for global active-active scenarios

---

## RDS Custom

RDS Custom provides managed RDS with **OS-level access**. Used when standard RDS restrictions prevent running required software.

### Supported Engines

- **Oracle** and **SQL Server** only (not MySQL, PostgreSQL, MariaDB)

### Standard RDS vs RDS Custom

| Capability | Standard RDS | RDS Custom |
|---|---|---|
| OS access | None | **Full OS access (SSH, SSM)** |
| Custom agent installation | Not allowed | Allowed (Oracle GoldenGate, etc.) |
| Patching control | AWS manages all patches | Customer controls patching |
| DB parameter changes | Limited to parameter groups | Full access |
| Use case | Fully managed DB | DB software needing OS-level tuning |

**EXAM TRAP:** If a question mentions "install a custom database agent" or "OS-level access to the database," the answer is **RDS Custom**, not standard RDS.

---

## RDS Decision Framework

### Which Engine to Use?

| Requirement | Answer |
|---|---|
| Open-source, most common | MySQL or PostgreSQL |
| Oracle or SQL Server compatibility required | Oracle or SQL Server on RDS |
| High performance, cloud-native, MySQL/PostgreSQL compatible | Aurora |
| Need OS access + Oracle or SQL Server | RDS Custom |
| NoSQL, key-value, massive scale | DynamoDB (not RDS) |

### HA vs Read Scaling Decision

| Requirement | Answer |
|---|---|
| Survive AZ failure automatically | Multi-AZ |
| Offload read traffic | Read Replica |
| Both HA and read scaling | Multi-AZ primary + Read Replicas |
| Global HA + reads across regions | Aurora Global Database |

### Connection Management Decision

| Scenario | Answer |
|---|---|
| Lambda functions connecting to RDS | **RDS Proxy** (mandatory for production) |
| High connection count from application | RDS Proxy (connection pooling) |
| IAM auth to DB required | RDS Proxy |
| Seamless credential rotation | RDS Proxy + Secrets Manager |

---

## Backup Cheat Sheet

| Feature | Automated Backup | Manual Snapshot |
|---|---|---|
| Retention | 1–35 days | Indefinite |
| PITR | Yes (5-minute granularity) | No (snapshot point only) |
| Survives DB deletion | **No** | **Yes** |
| Cross-region copy | Yes (after explicit copy action) | Yes |
| Cost | Free S3 equal to DB size | Charged per GB stored |

---

## Key Numbers to Memorize

| Item | Value |
|---|---|
| RDS read replicas max | 5 (RDS), 15 (Aurora) |
| Multi-AZ failover time | 1–2 minutes |
| Aurora storage copies | 6 (across 3 AZs) |
| Aurora writes need | 4 of 6 copies |
| Aurora reads need | 3 of 6 copies |
| Aurora storage max | 128 TB |
| Aurora storage increment | 10 GB |
| Aurora Global replication lag | < 1 second |
| Aurora Global failover | < 1 minute |
| Aurora replica promotion time | ~30 seconds |
| Automated backup retention max | 35 days |
| Automated backup granularity | 5 minutes |
| Aurora Serverless v2 min ACU | 0.5 ACU |
| Aurora Global secondary regions | Up to 5 |
| Aurora Global replicas per secondary | Up to 16 |
| RDS Proxy failover improvement | ~66% reduction |

---

## Common Exam Scenarios

**Scenario: Application experiencing slow read queries**
Answer: Add RDS Read Replica; configure the application to send reads to the replica endpoint. Multi-AZ does NOT help here.

**Scenario: Database must survive AZ failure with no manual intervention**
Answer: Enable Multi-AZ. Failover is automatic in 1–2 minutes. The standby promotes and the DNS endpoint flips.

**Scenario: Lambda functions getting TooManyConnections errors**
Answer: Add RDS Proxy between Lambda and RDS. Lambda connects to the proxy; the proxy pools connections to the DB.

**Scenario: Need to encrypt an existing unencrypted RDS instance**
Answer: Snapshot → copy snapshot with encryption enabled → restore from the encrypted snapshot → update app endpoints.

**Scenario: Global application needing < 1s replication and regional failover**
Answer: Aurora Global Database. Primary region + up to 5 secondary regions. Failover < 1 minute, RPO < 1 second.

**Scenario: Variable production workload with unpredictable spikes**
Answer: Aurora Serverless v2 (not v1 — no cold start, instant scaling, supports read replicas).

**Scenario: Oracle DB requiring third-party monitoring agent at OS level**
Answer: RDS Custom for Oracle. Provides OS access that standard RDS denies.

**Scenario: Need a backup that persists after the RDS instance is deleted**
Answer: Take a manual snapshot before deletion. Automated backups are deleted along with the instance.

---

## Exam Traps Summary

| Trap | Correct Answer |
|---|---|
| Multi-AZ standby is readable | FALSE — standby is NOT readable |
| Multi-AZ improves read performance | FALSE — it is for HA/DR only |
| Aurora replicas have replication lag | FALSE — shared storage, near-zero lag |
| Can enable encryption on existing unencrypted DB | FALSE — snapshot + copy + restore required |
| Automated backups persist after DB deletion | FALSE — use manual snapshots for persistence |
| RDS Proxy is needed for all applications | FALSE — primarily needed for Lambda (high connection churn) |
| Aurora Serverless v1 is fine for production | NOT recommended — cold start up to 30s when paused |
| Aurora Multi-AZ and Aurora Global Database are the same | FALSE — Multi-AZ = same region; Global = cross-region |
| RDS Custom supports all engines | FALSE — only Oracle and SQL Server |
| Read Replica and Multi-AZ use the same endpoint | FALSE — read replicas have their own separate endpoints |
