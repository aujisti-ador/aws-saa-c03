---
id: "perf-095"
domain: "performant"
service: "EC2"
difficulty: "easy"
type: "single"
options:
  A: "Cluster placement group — maximum 7 instances per group"
  B: "Spread placement group — maximum 7 instances per Availability Zone per group"
  C: "Partition placement group — maximum 7 instances per partition"
  D: "Spread placement group — maximum 7 instances per AWS Region per group"
answer: ["B"]
tags: ["ec2", "placement-group", "spread", "limits"]
---

A solutions architect is designing a highly available deployment for seven critical application servers. The requirement is that no two servers should ever share the same underlying physical hardware, ensuring that a single hardware failure cannot affect more than one server simultaneously. Which placement group type and its associated limit applies to this design?

### Explanation

**B is correct.** Spread placement groups are designed for exactly this use case: each instance is placed on distinct underlying hardware (different physical servers/racks). The key limit to know is that spread placement groups support a maximum of 7 running instances per Availability Zone per group. For the 7 critical servers described, a spread placement group in a single AZ exactly meets the requirement. If more than 7 instances are needed, additional spread groups across multiple AZs can be used.

**A is wrong.** Cluster placement groups do not have a 7-instance limit — they can contain many instances (hundreds) packed closely together. However, a cluster placement group does not guarantee separate hardware per instance. Instances in a cluster group share the same rack infrastructure, which is the opposite of what's needed for hardware fault isolation.

**C is wrong.** Partition placement groups do not have a 7-instance-per-partition limit. Each partition can contain many instances. The limit for partition placement groups is 7 partitions per Availability Zone. Partitions are groups of instances sharing no racks with other partitions — they do not guarantee individual hardware isolation within a partition.

**D is wrong.** The spread placement group limit is 7 instances per Availability Zone, not per Region. A Region contains multiple AZs, so "per Region" would be a much higher number. Understanding that the limit is per-AZ is important for multi-AZ spread architectures.
