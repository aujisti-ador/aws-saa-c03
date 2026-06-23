---
id: "perf-029"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Cluster placement group, because all instances share the same rack for the lowest network latency."
  B: "Spread placement group, because each instance is placed on distinct hardware, ensuring a single hardware failure affects only one instance."
  C: "Partition placement group, because instances are distributed across large distributed systems that share no single points of failure across partitions."
  D: "No placement group, and use Auto Scaling across multiple Availability Zones to handle failures automatically."
answer: ["B"]
tags: ["ec2", "placement-groups", "spread", "high-availability", "fault-tolerance"]
---

A financial services company runs seven critical EC2 instances — one per trading application — that must each remain operational independently. A hardware failure on any single rack must not take down more than one instance. The instances do not need to communicate with each other at high speed; availability is the primary concern. Which placement strategy BEST meets this requirement?

### Explanation

**B is correct.** A spread placement group places each instance on a separate physical rack with its own network and power supply. A maximum of seven instances per AZ are supported per spread placement group (extendable across AZs). This guarantees that a rack-level hardware failure impacts at most one instance, satisfying the isolation requirement exactly. Spread groups are the purpose-built solution for small groups of critical, independent instances.

**A is wrong** because a cluster placement group places instances on the same rack to maximise network performance. A single rack failure could take down all seven instances simultaneously — the worst possible outcome for this availability-focused requirement.

**C is wrong** because partition placement groups distribute instances across large partitions (groups of racks). Multiple instances can be in the same partition, so a single rack failure within a partition could still affect more than one instance, depending on how instances are distributed. Partition groups are optimised for large-scale distributed systems (e.g., Kafka, HDFS) with hundreds of instances, not small sets of seven critical, independent instances.

**D is wrong** because Auto Scaling across AZs provides availability at the AZ level but does not guarantee that individual instances within a single AZ are on separate physical hardware. If two instances are on the same rack and that rack fails, both are lost. Spread placement groups provide the hardware-level isolation guarantee that Auto Scaling alone cannot.
