---
id: "perf-054"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Instance store data persists through stop/start cycles but is lost on termination"
  B: "EBS root volume data is deleted on termination by default; setting DeleteOnTermination to 'N' preserves it"
  C: "Both instance store and EBS root volumes persist independently of the instance lifecycle"
  D: "EBS volumes are always deleted when the instance is stopped"
answer: ["B"]
tags: ["ec2", "ebs", "instance-store", "storage", "persistence"]
---

A developer terminates an EC2 instance and discovers the data on the root EBS volume is gone. A solutions architect reviews the configuration. Which statement about EC2 storage behavior is accurate, and what configuration would have prevented the data loss?

### Explanation

**B is correct.** The AWS EC2 FAQ states: "Data stored on an Amazon EBS volume will persist independently." However, the root EBS volume has a **DeleteOnTermination** flag that defaults to enabled (set to "Y"). The FAQ explicitly notes: "Set Delete On Terminate flag to 'N' to preserve root EBS volume after termination." Setting this flag to "N" before termination would have preserved the root volume.

**A is wrong** because instance store data does NOT persist through stop/start cycles. The EC2 FAQ is clear that "local instance store data persists only during instance lifetime" — stopping an instance causes instance store data loss even without termination.

**C is wrong** because instance store volumes do not persist independently of the instance lifecycle. Only EBS volumes persist independently; instance store data is ephemeral and tied directly to the physical host.

**D is wrong** because EBS volumes are not deleted when an instance is merely stopped. The DeleteOnTermination flag only applies upon **termination**, not on stop/start operations. EBS data survives stop/start cycles fully intact.
