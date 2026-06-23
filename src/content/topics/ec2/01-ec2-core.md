---
title: "EC2 Core & Instance Types"
order: 0
topicTitle: "Amazon EC2 & Auto Scaling"
topicDomain: "performant"
topicService: "EC2"
topicOrder: 2
topicSummary: "Instance types, pricing models, placement groups, storage, networking, and Auto Scaling patterns for the SAA-C03 exam."
topicTags: ["ec2", "instances", "auto-scaling", "spot", "reserved", "placement-groups"]
---

## Instance Families

EC2 instance names follow the format: `[family][generation][attributes].[size]`

Example: `m7g.2xlarge` — M family, 7th generation, Graviton (g), 2xlarge size.

### Family Reference

| Family | Optimized For | Letter | Example Uses |
|---|---|---|---|
| **M** (General Purpose) | Balanced CPU/RAM | m | Web servers, app servers, small databases |
| **T** (Burstable) | Variable CPU with credits | t | Dev/test, low-traffic web servers |
| **C** (Compute Optimized) | High CPU performance | c | Batch processing, ML inference, gaming |
| **R** (Memory Optimized) | High RAM | r | In-memory databases, Redis, SAP HANA |
| **X** (Memory Optimized) | Extreme memory | x | SAP HANA, in-memory databases, up to 24 TB |
| **z** (High frequency) | Highest clock speed | z | Financial trading, EDA, single-threaded apps |
| **I** (Storage Optimized) | High random IOPS NVMe | i | NoSQL databases, caches needing local NVMe |
| **D** (Dense Storage) | High sequential throughput HDD | d | Hadoop HDFS, data warehousing |
| **H** (High Disk Throughput) | HDD sequential throughput | h | MapReduce, distributed filesystems |
| **P** (GPU — general) | General-purpose GPU | p | ML training, HPC, GPU computing |
| **G** (GPU — graphics) | Graphics-focused GPU | g | Video transcoding, rendering, streaming games |
| **Inf** (Inferentia) | ML inference ASIC | inf | High-throughput ML inference (custom chip) |
| **Trn** (Trainium) | ML training ASIC | trn | Cost-efficient ML model training |
| **Hpc** (HPC) | High-performance computing | hpc | CFD, molecular dynamics, tightly-coupled HPC |

### Attribute Suffixes

| Suffix | Meaning |
|---|---|
| `a` | AMD EPYC processor |
| `g` | Graviton ARM processor (AWS-designed) |
| `i` | Intel processor (explicit) |
| `n` | High network bandwidth |
| `d` | Local NVMe SSD storage |
| `e` | Extra storage or memory |
| `z` | High frequency CPU |
| `metal` | Bare metal (no hypervisor) |

---

## T-Series Burstable Instances

T instances (T2, T3, T3a, T4g) use a **CPU credit model** to provide burst performance above the instance's baseline.

### CPU Credit Mechanics

| Concept | Detail |
|---|---|
| **Baseline CPU** | Percentage of vCPU available continuously (e.g., t3.micro = 10%) |
| **Burst CPU** | Up to 100% vCPU when credits are available |
| **Credit accrual** | Earn 1 CPU credit = 1 vCPU × 1 minute at 100% |
| **Credit decay** | Credits expire after 24 hours |
| **Launch credits** | New instances start with a balance of launch credits (T2 only) |

### T-Series Comparison

| Series | Processor | Notes |
|---|---|---|
| T2 | Intel Xeon | Oldest; supports standard mode; launch credits; not in current-gen |
| T3 | Intel Xeon Scalable | Unlimited mode enabled by default; EBS-optimized by default |
| T3a | AMD EPYC | Same as T3 but ~10% cheaper; AMD processor |
| T4g | AWS Graviton2 (ARM) | Best price/performance of T series; ~40% better value; ARM64 only |

### Unlimited Mode — Exam Trap

- When **unlimited mode is enabled** (default on T3/T4g), the instance can burst without running out of credits.
- If the instance bursts beyond its accrued credits, you are **charged $0.05 per additional vCPU-hour** on Linux ($0.096 on Windows).
- This can lead to **unexpected charges** on T3/T4g instances if CPU is consistently high.
- Disable unlimited mode or switch to a C/M series instance for workloads with sustained high CPU.

---

## Pricing Models

### Comparison Table

| Model | Commitment | Discount vs On-Demand | Interruption | Best For |
|---|---|---|---|---|
| **On-Demand** | None | 0% | No | Short-term, unpredictable, dev/test |
| **Reserved (Standard)** | 1 or 3 years | Up to **72%** | No | Steady-state 24/7 workloads |
| **Reserved (Convertible)** | 1 or 3 years | Up to **54%** | No | Steady-state with flexibility to change family |
| **Savings Plans (Compute)** | 1 or 3 years | Up to **66%** | No | Flexible — applies to EC2, Lambda, Fargate |
| **Savings Plans (EC2 Instance)** | 1 or 3 years | Up to **72%** | No | Specific instance family in a region |
| **Savings Plans (SageMaker)** | 1 or 3 years | Up to **64%** | No | SageMaker usage only |
| **Spot** | None | Up to **90%** | Yes (2-min notice) | Fault-tolerant, stateless, batch |
| **Dedicated Host** | On-demand or Reserved | Variable | No | BYOL, compliance requiring physical isolation |
| **Dedicated Instance** | On-demand | Variable | No | Compliance, single-tenant hardware |
| **Capacity Reservation** | None | 0% | No | Guaranteed capacity in a specific AZ |

### Reserved Instance Details

- **Term**: 1 year or 3 years (3-year gives deeper discount).
- **Payment**: All Upfront (deepest discount) / Partial Upfront / No Upfront.
- **Standard RI**: Cannot change instance family, OS, or tenancy. Can sell on **RI Marketplace**.
- **Convertible RI**: Can exchange for different family, OS, tenancy — but cannot sell on Marketplace.
- **Regional RI**: Discount applies across all AZs in region; no capacity reservation.
- **Zonal RI**: Discount + **capacity reservation** in a specific AZ.
- **Scheduled RI**: Deprecated — replaced by Capacity Reservations + Savings Plans.

### Spot Instances

- Spare AWS capacity sold at up to 90% discount.
- AWS can **interrupt** your Spot instance with **2 minutes notice** when it needs capacity back.
- Interruption options: **Terminate** (default), **Stop**, or **Hibernate**.
- **Persistent request**: if interrupted, Spot request re-submits automatically when capacity returns.
- **One-time request**: terminates and does not re-submit.
- **Spot Fleet**: a collection of Spot + (optionally) On-Demand requests across multiple instance types and AZs. Strategies:
  - `lowestPrice`: cheapest pool (risk of interruption spikes)
  - `diversified`: spread across pools (better availability)
  - `capacityOptimized`: AWS picks pool with most available Spot capacity (lowest interruption risk)
  - `priceCapacityOptimized`: best of price and capacity (recommended for most)
- **Spot Blocks** (previously 1–6 hour reservations): **no longer available** to new customers.
- **Hibernation**: saves RAM to EBS root volume; instance resumes from saved state.

**Use cases for Spot:** Big data (EMR), CI/CD pipelines, image/video rendering, genomics, batch processing, stateless web tier behind ALB (always pair with On-Demand base).

---

## Placement Groups

Control how EC2 instances are physically placed on hardware within AWS infrastructure.

### Cluster Placement Group

| Attribute | Value |
|---|---|
| Hardware placement | All instances on **same rack** (sometimes same host) |
| AZ scope | **Single AZ** |
| Network performance | Up to **100 Gbps** between instances; 10 Gbps+ guaranteed |
| Failure risk | Single rack failure affects all instances |
| Best for | HPC, MPI, tightly-coupled distributed computing, low-latency ML training |

**Exam tip:** If you need the lowest possible latency between instances (e.g., HPC workloads), choose Cluster. Accept the risk of single-rack failure.

### Spread Placement Group

| Attribute | Value |
|---|---|
| Hardware placement | Each instance on **distinct underlying hardware** |
| AZ scope | Up to **7 instances per AZ** (hard limit) |
| Multi-AZ | Yes — can span multiple AZs |
| Failure risk | Minimized — separate racks, separate power |
| Best for | Critical applications requiring maximum isolation (databases, ZooKeeper, etc.) |

**Exam trap:** Hard limit of **7 instances per AZ** in a Spread Placement Group. If you need more, use Partition instead.

### Partition Placement Group

| Attribute | Value |
|---|---|
| Hardware placement | Each partition = separate rack with own power/network |
| Partitions per AZ | Up to **7** |
| Instances per partition | Hundreds |
| AZ scope | Single AZ or multi-AZ |
| Instance awareness | Can query which partition an instance is in via metadata |
| Best for | Distributed big data: **Kafka, HDFS, Cassandra, HBase** |

**Decision rule:**
- Low latency between ALL instances → **Cluster**
- Critical individual instances, small count → **Spread**
- Distributed systems with rack isolation awareness → **Partition**

---

## AMI (Amazon Machine Image)

An AMI defines the OS, software, configuration, and storage for an EC2 instance launch.

### AMI Types

| Type | Root Volume | Boot Time | Flexibility |
|---|---|---|---|
| **EBS-backed** | EBS snapshot | Fast (~seconds) | Can stop/start, hibernate |
| **Instance Store-backed** | Instance store (ephemeral) | Slower (minutes) | Cannot stop; only terminate or reboot |

**Exam tip:** If you need to stop an instance, it must be EBS-backed. Instance store data is **lost on stop/terminate** (but not reboot).

### AMI Properties

- **Region-specific**: an AMI only exists in the region it was created in. Copy to other regions using `CopyImage`.
- **Account-specific by default**: can share with specific accounts or make public.
- **Encryption**: AMI can be encrypted (EBS snapshot encryption). Cannot remove encryption from an encrypted AMI directly; must copy with a new CMK or unencrypted copy.
- **Golden AMI pattern**: pre-bake all software, configs, and patches into the AMI. Launch instances from Golden AMI for fastest boot with no bootstrap delay.

---

## User Data & Bootstrap

- **User Data**: a script (bash or PowerShell) that runs **once on first boot** of a new instance.
- Runs as root/SYSTEM.
- Limit: 16 KB (base64-encoded).
- Use for: installing packages, downloading code, setting environment variables at launch.
- To re-run on every boot: put script in `/var/lib/cloud/scripts/per-boot/` (Linux).

---

## EC2 Instance Metadata Service (IMDS)

Instances can retrieve their own metadata at: `http://169.254.169.254/latest/meta-data/`

### IMDSv1 vs IMDSv2

| Version | Method | Security |
|---|---|---|
| **IMDSv1** | Simple GET request (no token) | Vulnerable to SSRF attacks |
| **IMDSv2** | Session-oriented (PUT for token first, then GET) | Resistant to SSRF |

**IMDSv2 flow:**
```bash
TOKEN=$(curl -X PUT "http://169.254.169.254/latest/api/token" \
  -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
curl -H "X-aws-ec2-metadata-token: $TOKEN" \
  http://169.254.169.254/latest/meta-data/instance-id
```

**Exam tip:** Best practice is to **enforce IMDSv2** (set `HttpTokens=required` in instance metadata options). IMDSv1 can be exploited via SSRF to steal IAM role credentials.

**Useful metadata paths:**
- `/latest/meta-data/instance-id`
- `/latest/meta-data/public-ipv4`
- `/latest/meta-data/iam/security-credentials/<role-name>`
- `/latest/user-data`

---

## EC2 Hibernate

Saves the instance RAM to the **encrypted EBS root volume**, then stops the instance. On restart, RAM is restored — processes resume from where they stopped.

| Requirement | Detail |
|---|---|
| EBS root volume | Must be **encrypted** |
| Max RAM | 150 GB |
| Max hibernate duration | **60 days** |
| Instance families | Not all families supported; check docs (C3, C4, C5, M3, M4, M5, R3, R4, R5 supported) |
| Supported OS | Linux, Windows |
| Boot time | Faster than cold start (no OS boot, no app init) |

**Use cases:** Long-running processes you want to pause without losing state, pre-warm instances for fast scale-out.

---

## EC2 Networking

### Enhanced Networking (ENA)

- **ENA (Elastic Network Adapter)**: supports up to **100 Gbps** on supported instance types.
- Required for instances to achieve network speeds above 10 Gbps.
- Supported on most current-generation instances (M5, C5, R5, and newer).
- Uses SR-IOV (Single Root I/O Virtualization) for higher throughput and lower CPU overhead.

### Elastic Fabric Adapter (EFA)

- Network interface for **HPC and ML training** requiring extremely low-latency, high-throughput communication.
- Supports **OS-bypass** — application communicates directly with the hardware (bypasses OS network stack).
- Requires a supported instance type and Linux (OS-bypass not supported on Windows).
- Used with MPI (Message Passing Interface) for tightly-coupled HPC workloads.

| Adapter | Use Case | Max Throughput |
|---|---|---|
| Elastic Network Interface (ENI) | Standard networking | Up to ~25 Gbps |
| Elastic Network Adapter (ENA) | High-throughput workloads | Up to 100 Gbps |
| Elastic Fabric Adapter (EFA) | HPC / MPI / ML distributed training | Up to 400 Gbps (OS-bypass) |

---

## EC2 Instance Connect & Session Manager

| Method | Port Needed | Requires SSH Key | IAM Controlled | Best For |
|---|---|---|---|---|
| SSH | 22 (inbound) | Yes | No | Traditional access |
| EC2 Instance Connect | 22 (inbound) | No (temporary key injected) | Yes (IAM policy) | Browser-based, key-free SSH |
| SSM Session Manager | No open ports | No | Yes (IAM + SSM agent) | Most secure; no inbound port; works in private subnets |

**Exam tip:** SSM Session Manager is the preferred method for production because it requires **no inbound security group rules**, no SSH keys, all sessions logged to CloudWatch/S3, and works for instances with no public IP.

---

## Key Numbers for the Exam

| Metric | Value |
|---|---|
| Spot interruption notice | **2 minutes** |
| User data size limit | **16 KB** (base64-encoded) |
| Hibernate max duration | **60 days** |
| Max RAM for hibernate | **150 GB** |
| Spread PG max per AZ | **7 instances** |
| Partition PG max partitions per AZ | **7 partitions** |
| IMDSv2 session TTL max | **21600 seconds** (6 hours) |
| Default VPC CIDR | `172.31.0.0/16` |
| Metadata endpoint | `169.254.169.254` |
| ENA max throughput | **100 Gbps** |

---

## Exam Traps Summary

- **T3/T4g unlimited mode is on by default** — sustained high CPU leads to extra charges.
- **Spot 2-minute notice** — design your application to checkpoint state frequently.
- **Spot Blocks are discontinued** for new customers.
- **Standard RI can be sold on Marketplace; Convertible RI cannot**.
- **Zonal RI provides capacity reservation; Regional RI does not**.
- **Savings Plans (Compute)** cover EC2, Lambda, and Fargate — more flexible than EC2 Instance Savings Plans.
- **Cluster PG = single AZ** — cannot span AZs.
- **Spread PG hard limit = 7 instances per AZ** — use Partition for larger distributed systems.
- **EBS-backed AMI** allows stop/start; **instance store-backed** does NOT allow stop (only terminate or reboot).
- **IMDSv2 should be enforced** — IMDSv1 is vulnerable to SSRF attacks.
- **Hibernate requires encrypted EBS root volume** — it will fail if the root volume is unencrypted.
- **EFA requires Linux** for OS-bypass mode (Windows instances can use EFA but without OS-bypass, losing the key HPC benefit).
