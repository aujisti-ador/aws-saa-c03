---
id: "perf-011"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Use a Cluster Placement Group in a single AZ."
  B: "Use a Spread Placement Group across multiple AZs."
  C: "Use a Partition Placement Group."
  D: "Enable Enhanced Networking on the instances."
answer: ["A"]
tags: ["ec2", "placement-group", "hpc", "networking"]
---

A company runs a tightly-coupled HPC (High Performance Computing) application that requires the lowest possible network latency between nodes. All nodes must communicate with each other at maximum bandwidth. Which EC2 placement strategy should they use?

### Explanation

**A is correct.** Cluster Placement Groups pack instances on the same underlying hardware rack in a single AZ. This provides the lowest network latency (up to 25 Gbps between instances with Enhanced Networking) — ideal for tightly-coupled HPC workloads like MPI-based simulations.

**B is wrong** — Spread Placement Groups place each instance on different hardware across AZs to maximize fault tolerance. This increases, not decreases, inter-node latency.

**C is wrong** — Partition Placement Groups distribute instances across partitions on different racks. Used for distributed systems like HDFS or Cassandra, not for lowest-latency HPC.

**D is wrong** — Enhanced Networking improves network performance for individual instances but doesn't ensure instances are physically close. Cluster Placement Group + Enhanced Networking together is the optimal combination.
