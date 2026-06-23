---
id: "perf-030"
domain: "performant"
service: "EBS"
difficulty: "medium"
type: "single"
options:
  A: "Use gp2 volumes and increase volume size to automatically scale IOPS linearly."
  B: "Use gp3 volumes and independently provision the required IOPS and throughput without increasing volume size."
  C: "Use io2 Block Express volumes to achieve the highest possible IOPS for latency-sensitive transactional workloads."
  D: "Use st1 (throughput-optimized HDD) volumes for cost-efficient sequential I/O operations."
answer: ["B"]
tags: ["ebs", "gp3", "iops", "throughput", "volume-types"]
---

A company migrated its MySQL database to an EC2 instance with a gp2 EBS volume. During peak hours, the database reaches the maximum IOPS of the gp2 volume (limited by volume size) and query latency increases. The team needs to increase IOPS to 6,000 without provisioning a larger volume, while keeping costs as low as possible. Which EBS volume type and configuration BEST meets these requirements?

### Explanation

**B is correct.** gp3 volumes decouple IOPS from volume size — you can independently provision up to 16,000 IOPS and 1,000 MB/s throughput regardless of volume size. With gp2, IOPS scales at 3 IOPS/GB, so to reach 6,000 IOPS you would need a 2,000 GB volume; gp3 provides the same 6,000 IOPS on a much smaller (cheaper) volume. gp3 is also approximately 20% less expensive per GB than gp2 for the same capacity.

**A is wrong** because gp2 IOPS are tied to volume size at 3 IOPS/GB (minimum 100, maximum 16,000). To achieve 6,000 IOPS, you must provision a 2,000 GB gp2 volume. Increasing volume size purely for IOPS when the storage space is not needed wastes money — precisely the situation gp3 was designed to solve.

**C is wrong** because io2 Block Express volumes offer the highest IOPS ceiling (up to 256,000 IOPS per volume) and sub-millisecond latency for the most demanding workloads. However, they cost significantly more than gp3 per IOPS. At 6,000 IOPS, gp3 delivers the required performance at substantially lower cost, making io2 over-provisioned and unnecessarily expensive for this scenario.

**D is wrong** because st1 throughput-optimized HDD volumes are designed for sequential large-block workloads (log processing, data warehousing) and cannot serve as boot volumes or support high IOPS for random-access database I/O. They deliver high MB/s throughput but low IOPS, which is unsuitable for a transactional MySQL workload.
