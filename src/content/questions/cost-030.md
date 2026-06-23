---
id: "cost-030"
domain: "cost-optimized"
service: "EBS"
difficulty: "medium"
type: "single"
options:
  A: "Migrate all volumes from gp2 to gp3 and provision only the IOPS and throughput required by each workload."
  B: "Migrate all volumes from gp2 to io2 to get higher IOPS efficiency."
  C: "Enable EBS encryption on all volumes to reduce storage costs."
  D: "Take daily EBS snapshots and delete the original volumes, restoring only when needed."
answer: ["A"]
tags: ["ebs", "gp3", "gp2", "cost", "iops"]
---

A company has a large fleet of EC2 instances using gp2 EBS volumes. A review shows that most volumes were over-provisioned in size solely to achieve higher IOPS (since gp2 IOPS scale with volume size at 3 IOPS/GB). The company wants to reduce EBS costs without impacting application performance. Which action achieves this?

### Explanation

**A is correct.** gp3 volumes decouple IOPS and throughput from volume size. With gp3, you provision the exact IOPS and throughput you need independently of the volume's GiB size. This eliminates the need to over-provision volume size just to get more IOPS—a common pattern with gp2. gp3 also costs ~20% less per GB than gp2 for the base storage rate. By migrating to gp3 and right-sizing both capacity and IOPS, the company can significantly reduce EBS costs while maintaining or exceeding the required performance.

**B is wrong** — io2 (Provisioned IOPS SSD) volumes cost significantly more per GB and per IOPS than gp2 or gp3. They are designed for I/O-intensive workloads requiring sustained high IOPS (above 16,000) or sub-millisecond latency. Migrating a general-purpose fleet to io2 would dramatically increase costs, not reduce them.

**C is wrong** — EBS encryption is a security feature that has no impact on storage pricing. Enabling or disabling encryption does not change the cost of EBS volumes.

**D is wrong** — Deleting volumes and restoring from snapshots is operationally impractical for production databases or applications that need persistent storage. Snapshot storage has its own cost, and this approach introduces significant recovery time and operational risk.
