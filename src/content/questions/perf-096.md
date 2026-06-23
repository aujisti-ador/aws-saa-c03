---
id: "perf-096"
domain: "performant"
service: "EBS"
difficulty: "medium"
type: "single"
options:
  A: "gp2 (General Purpose SSD) — IOPS scale with volume size at 3 IOPS per GB"
  B: "io2 Block Express — designed for workloads requiring more than 16,000 IOPS"
  C: "st1 (Throughput Optimized HDD) — high sequential throughput up to 500 MB/s"
  D: "gp3 (General Purpose SSD) — IOPS and throughput provisioned independently of volume size"
answer: ["D"]
tags: ["ebs", "gp3", "iops", "volume-type", "cost"]
---

A database team runs MySQL on EC2 with an EBS volume. They currently use a gp2 volume and need to provision 10,000 IOPS without increasing the volume size beyond 100 GB. With gp2, they would need a 3,333 GB volume to reach 10,000 IOPS (3 IOPS/GB). They want a more cost-effective solution. Which EBS volume type allows independent IOPS provisioning?

### Explanation

**D is correct.** EBS gp3 volumes decouple IOPS and throughput from volume size. With gp3, you can provision any IOPS level from 3,000 to 16,000 IOPS and any throughput from 125 MB/s to 1,000 MB/s, completely independent of volume size. A 100 GB gp3 volume can be provisioned with 10,000 IOPS at a fraction of the cost of a 3,333 GB gp2 volume. gp3 is also 20% cheaper per GB-month than gp2, making it the AWS-recommended replacement for gp2 in most use cases.

**A is wrong.** gp2 volumes provision IOPS based on volume size (3 IOPS per GB, minimum 100, maximum 16,000). To achieve 10,000 IOPS with gp2, the volume must be at least 3,333 GB — creating unnecessary storage cost. This is the problem described in the scenario.

**B is wrong.** io2 Block Express supports up to 256,000 IOPS and is designed for the most demanding database workloads requiring IOPS well above 16,000. For 10,000 IOPS, io2 is over-engineered and significantly more expensive than gp3. io2 is appropriate when gp3's maximum of 16,000 IOPS is insufficient.

**C is wrong.** st1 (Throughput Optimized HDD) is designed for large, sequential workloads like data warehouses and log processing. It measures performance in MB/s throughput, not random IOPS, and is not suitable for random I/O database workloads like MySQL.
