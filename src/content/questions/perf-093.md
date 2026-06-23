---
id: "perf-093"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Spread placement group, to distribute instances across multiple hardware racks"
  B: "Partition placement group, to separate groups of instances across logical partitions"
  C: "Cluster placement group, to place all instances on hardware with the highest network bandwidth within a single Availability Zone"
  D: "No placement group — use Enhanced Networking (ENA) on each instance instead"
answer: ["C"]
tags: ["ec2", "placement-group", "cluster", "hpc", "low-latency"]
---

A computational fluid dynamics research team runs a tightly coupled HPC simulation across 64 instances that use MPI to communicate. The simulation is extremely sensitive to network latency between nodes — even a few milliseconds of extra latency cause the job to run hours longer. The team needs the absolute lowest possible inter-node latency. Which placement group type should the architect recommend?

### Explanation

**C is correct.** Cluster placement groups pack instances physically close together within a single Availability Zone on the same high-bandwidth, low-latency network segment. Instances in a cluster placement group can achieve up to 100 Gbps network throughput between instances and the lowest possible inter-instance latency (single-digit microseconds). This is the AWS-recommended placement group for tightly coupled HPC workloads using MPI. The trade-off is that all instances reside in a single AZ, creating a single point of failure for the placement group.

**A is wrong.** Spread placement groups distribute instances across distinct underlying hardware racks within an AZ (or across multiple AZs). They maximize resilience by ensuring no two instances share the same rack. However, this physical separation increases inter-instance latency compared to cluster placement groups. Spread is designed for fault isolation, not HPC latency optimization. It also has a hard limit of 7 instances per AZ.

**B is wrong.** Partition placement groups divide instances into logical partitions, where each partition has its own set of racks. This is designed for large distributed systems (Hadoop, Cassandra, HDFS) where rack isolation for fault domains is important. Partition placement groups do not optimize for minimum network latency — partitions may span different rack sets.

**D is wrong.** Enhanced Networking (ENA) improves network performance on individual instances and should be used with cluster placement groups, but on its own it does not control physical placement. Without a cluster placement group, instances may be placed on hardware far apart in the data center, limiting effective latency improvement from ENA alone.
