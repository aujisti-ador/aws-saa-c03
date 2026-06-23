---
id: "perf-094"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Cluster placement group — places all nodes on the same rack for maximum network performance"
  B: "Spread placement group — places each node on a distinct rack to maximize fault isolation"
  C: "Partition placement group — divides nodes into groups where each group shares no racks with other groups"
  D: "No placement group — Hadoop manages its own rack awareness through configuration files"
answer: ["C"]
tags: ["ec2", "placement-group", "partition", "hadoop", "distributed-systems"]
---

A data engineering team runs a 90-node Apache Hadoop cluster on EC2. The cluster uses HDFS rack awareness to ensure data blocks are replicated across different physical racks for fault tolerance. The team wants AWS to automatically assign rack topology information so Hadoop can make intelligent block placement decisions. Which EC2 placement group type supports this requirement?

### Explanation

**C is correct.** Partition placement groups are specifically designed for large distributed systems like Hadoop, Cassandra, and HBase that use rack awareness for fault domain isolation. Each partition represents a set of instances that share no underlying hardware with instances in other partitions. AWS provides partition topology metadata through the EC2 instance metadata service, which Hadoop can use for rack awareness configuration. Partitions can span hundreds of instances (up to 7 partitions per AZ), making them suitable for large clusters.

**A is wrong.** Cluster placement groups place all instances on the same high-speed hardware within a single AZ. While this is excellent for low-latency MPI workloads, it provides no rack-level isolation — all instances share the same rack infrastructure. This means HDFS replicas could be on hardware that fails simultaneously, defeating the purpose of replication.

**B is wrong.** Spread placement groups limit each AZ to a maximum of 7 instances per placement group — far too few for a 90-node Hadoop cluster. Spread is designed for small numbers of critical instances (like primary database servers) that must each be on completely separate hardware.

**D is wrong.** While Hadoop can be manually configured with rack awareness using custom topology scripts, the question asks which AWS feature automatically provides rack topology information. Partition placement groups provide this via instance metadata, eliminating the need for manual rack configuration. Manual configuration is error-prone and requires ongoing maintenance.
