---
id: "perf-028"
domain: "performant"
service: "EC2"
difficulty: "easy"
type: "single"
options:
  A: "Partition placement group, to spread instances across logical partitions that do not share underlying hardware."
  B: "Spread placement group, to place each instance on distinct underlying hardware to minimize correlated failures."
  C: "Cluster placement group, to co-locate instances on the same underlying hardware rack for low-latency, high-bandwidth inter-node communication."
  D: "Dedicated hosts, to ensure exclusive use of physical servers for licensing and compliance requirements."
answer: ["C"]
tags: ["ec2", "placement-groups", "cluster", "hpc", "network-performance"]
---

A research institute runs a tightly coupled High Performance Computing (HPC) simulation on Amazon EC2. The simulation uses MPI (Message Passing Interface) and requires extremely low network latency and high bandwidth between nodes — the inter-node communication performance directly determines overall simulation runtime. Which EC2 placement strategy MOST improves inter-node network performance for this workload?

### Explanation

**C is correct.** A cluster placement group packs instances into a single Availability Zone on the same underlying rack, minimising physical distance and network hops between instances. This delivers the lowest possible network latency (single-digit microseconds) and the highest network bandwidth (up to 100 Gbps with enhanced networking / Elastic Fabric Adapter). MPI-based HPC workloads are the canonical use case for cluster placement groups.

**A is wrong** because partition placement groups distribute instances across separate partitions (racks) with isolated power and networking. Partitions deliberately *increase* physical separation to reduce correlated failures, which is the opposite of what MPI workloads need. Partition groups are designed for large distributed workloads like Hadoop and Cassandra, not tightly coupled HPC.

**B is wrong** because spread placement groups place each instance on distinct underlying hardware — maximising fault isolation. Like partition groups, they deliberately separate instances across different racks and possibly different AZs, which increases network latency. Spread groups are best for small numbers of critical instances that must survive single hardware failures.

**D is wrong** because Dedicated Hosts provide visibility into and control over physical server placement for licensing or compliance purposes. They do not guarantee that instances on a dedicated host are co-located with each other for HPC networking, and they do not offer the low-latency networking characteristics of a cluster placement group.
