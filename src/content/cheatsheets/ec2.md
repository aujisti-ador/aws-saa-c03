---
title: "EC2 & Auto Scaling Cheatsheet"
domain: "performant"
order: 2
summary: "Instance families, pricing models, placement groups, AMI, Auto Scaling policies — EC2 quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| On-Demand instance limit (default) | 32 vCPUs per region |
| Spot instance limit | 20x On-Demand limit |
| Reserved Instances | 20 per AZ per instance type |
| Elastic IPs per region | 5 |
| Security groups per instance | 5 |
| AMI max size | No hard limit (EBS snapshot-based) |
| Max EBS volumes per instance | 40 |
| Placement group per request (Cluster) | No limit on instances, but same rack |
| Spread placement group max instances | 7 per AZ |
| Partition placement group max partitions | 7 per AZ |
| Hibernate max RAM | 150 GB |
| Hibernate max duration | 60 days |
| EC2 User Data max size | 16 KB |

---

## Instance Family Quick Reference

| Family | Type | vCPU/RAM Ratio | Use Case |
|---|---|---|---|
| M (General) | Balanced | 1:4 | Web servers, app servers, dev environments |
| T (Burstable) | Burstable | Variable | Low-traffic web apps, dev/test, small DBs |
| C (Compute) | Compute-optimized | 1:2 | HPC, batch processing, media encoding, gaming |
| R (Memory) | Memory-optimized | 1:8 | In-memory DBs, real-time analytics, SAP HANA |
| X (Memory XL) | Memory-optimized | 1:16+ | In-memory DBs (SAP HANA), high-mem workloads |
| I (Storage) | Storage-optimized | NVMe SSD | NoSQL DBs, data warehousing, Elasticsearch |
| D (Dense) | Storage-optimized | HDD | Hadoop, data warehouse, distributed file systems |
| P (GPU) | GPU-accelerated | GPU | ML training, HPC, video rendering |
| G (Graphics) | GPU-accelerated | GPU | Graphics-intensive, ML inference, video streaming |
| Inf | Inferentia | — | ML inference (custom AWS chip, cost-optimized) |
| Trn | Trainium | — | ML training (custom AWS chip) |
| A (Arm) | General | Arm-based | Scale-out workloads, containers, microservices |

**T-series Burst:** T instances earn CPU credits during idle, spend during burst. T3/T3a default to unlimited mode (can incur extra charge). Use `t3.micro` for dev; avoid for sustained CPU workloads.

---

## Pricing Models Comparison

| Model | Commitment | Discount vs On-Demand | Flexibility | Best For |
|---|---|---|---|---|
| On-Demand | None | 0% | Full | Short-term, unpredictable, dev/test |
| Reserved Instance (Standard) | 1 or 3 yr | Up to 72% | Fixed type/AZ | Steady-state baseline, predictable |
| Reserved Instance (Convertible) | 1 or 3 yr | Up to 54% | Can change family/OS | When uncertain about future needs |
| Savings Plans (Compute) | 1 or 3 yr | Up to 66% | Any instance, region, OS | Flexible RI alternative; covers Lambda/Fargate too |
| Savings Plans (EC2 Instance) | 1 or 3 yr | Up to 72% | Same family, same region | When family is fixed but size may change |
| Spot | None | Up to 90% | Interruptible (2 min notice) | Fault-tolerant, batch, flexible start/end |
| Dedicated Host | Per host | — | Whole physical server | License compliance (BYOL), regulatory |
| Dedicated Instance | Per instance | — | Per-instance dedicated HW | No sharing with other accounts |
| Capacity Reservation | None | 0% (can combine with SP/RI) | Reserved capacity, pay regardless | Critical workloads needing guaranteed capacity |

**RI Purchase Types:** All Upfront (max discount) > Partial Upfront > No Upfront.
**Spot Interruption:** 2-minute warning via instance metadata and EventBridge. Use Spot Fleets or EC2 Fleet for pooling.

---

## Placement Groups

| Type | Topology | Max Instances | Network | Use Case |
|---|---|---|---|---|
| Cluster | Same rack, same AZ | No hard limit | 10 Gbps+ (lowest latency) | HPC, tightly-coupled distributed computing |
| Spread | Different racks, different hardware | 7 per AZ | Standard | Critical instances needing isolation from failures |
| Partition | Different racks (partitions), same/multiple AZ | 7 partitions per AZ, 100s of instances | Standard | Hadoop, Kafka, Cassandra — rack-aware apps |

- **Cluster:** Max throughput, single point of failure at AZ level.
- **Spread:** Protects from simultaneous hardware failure. Hard limit of 7 instances per AZ.
- **Partition:** Each partition is a separate rack. Instances know their partition ID via metadata.

---

## Auto Scaling Policies

| Policy Type | Trigger | Cooldown | Best For |
|---|---|---|---|
| Target Tracking | Metric crosses target value | Default 300s | CPU at 60%, ALB requests per target |
| Step Scaling | CloudWatch alarm; scale by steps based on metric magnitude | Configurable | Proportional response to metric severity |
| Simple Scaling | CloudWatch alarm; single scaling action | Default 300s (must complete cooldown before next action) | Basic, legacy use — prefer step or target |
| Scheduled Scaling | Time-based (cron or one-time) | N/A | Known traffic patterns (e.g., 9am–5pm business hours) |
| Predictive Scaling | ML-based forecast from historical data | N/A | Cyclical traffic, proactive provisioning |

**Cooldown period:** After a scaling activity, ASG waits (default 300s) before another scaling action. Target tracking has built-in wait.

---

## AMI Types

| Type | Boot Time | Cost | Use Case |
|---|---|---|---|
| EBS-backed | Seconds | EBS storage costs | Most workloads; supports stop/start |
| Instance Store-backed | Minutes | S3 storage costs | Cannot stop (only terminate); fastest I/O |

**AMI sharing:** AMIs can be shared across accounts and made public. Encrypted AMI requires sharing CMK too.
**AMI copy:** Can copy across regions (creates new AMI). Cross-region copy required before cross-region launch.

---

## Instance Lifecycle & Hibernation

| State | Billing | RAM | EBS | Use |
|---|---|---|---|---|
| Running | Yes | Active | Attached | Normal operation |
| Stopped | No (EBS charges remain) | Lost | Preserved | Cost saving with data persistence |
| Hibernated | No (EBS charges remain) | Saved to EBS | Preserved | Fast resume, preserves in-memory state |
| Terminated | No | Lost | Deleted (by default) | Permanent deletion |

**Hibernate prerequisites:** EBS root volume encrypted, instance RAM ≤150 GB, supported families, not Spot (by default).

---

## Exam Traps

- **T-series unlimited mode** can generate extra charges if CPU credits are exhausted — monitor CPUCreditBalance.
- **Spot Instances 2-minute warning** — not instant termination. Use the interruption notice to drain and checkpoint.
- **Dedicated Host vs Dedicated Instance:** Host = you manage the physical server (BYOL). Instance = just isolated hardware, AWS manages server.
- **Reserved Instances are billing constructs**, not capacity reservations. Use Capacity Reservations for guaranteed capacity.
- **Convertible RIs cannot be sold** on the Reserved Instance Marketplace (Standard RIs can).
- **Placement group — Cluster is high-bandwidth but single-AZ.** If the AZ fails, all instances fail.
- **Spread placement group max is 7 per AZ** — not 7 per region. Small limit for critical instances.
- **Auto Scaling cooldown does NOT apply to scheduled actions.**
- **Simple scaling waits for cooldown before re-evaluating** — during high traffic spikes this can be slow. Use step scaling instead.
- **ASG health check types: EC2 (default) vs ELB.** Must explicitly enable ELB health checks to replace unhealthy app-tier instances.
- **Instance Store data is lost** on stop, hibernate, or termination — ephemeral by definition.
- **User Data runs only on first boot by default.** To re-run, set instance metadata `user-data-executed` or use cloud-init directives.
- **Savings Plans cover Lambda and Fargate** in addition to EC2. Compute Savings Plans are the most flexible.
- **EC2 memory and disk-used metrics are NOT available by default** — require CloudWatch Agent installation.
