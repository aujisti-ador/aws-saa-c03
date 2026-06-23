---
id: "cost-054"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Migrate existing gp2 volumes to gp3 volumes and independently configure the required IOPS and throughput"
  B: "Migrate existing gp2 volumes to io2 volumes to get higher IOPS at lower cost"
  C: "Increase the size of gp2 volumes to automatically gain more IOPS"
  D: "Take EBS snapshots of gp2 volumes and restore them as st1 throughput-optimized volumes"
answer: ["A"]
tags: ["ebs", "gp3", "gp2", "storage-optimization", "cost"]
---

A company has hundreds of EC2 instances running production workloads with gp2 EBS volumes. Many volumes are larger than necessary — they were over-provisioned in size specifically to obtain enough IOPS (gp2 delivers 3 IOPS per GB). The team wants to reduce EBS storage costs while maintaining the required IOPS levels. A solutions architect has determined that most volumes only need 3,000–6,000 IOPS but are sized at 2–4 TB to achieve this. What is the MOST cost-effective solution?

### Explanation

**A is correct.** Amazon EBS gp3 volumes decouple IOPS and throughput from storage size. gp3 provides a baseline of 3,000 IOPS and 125 MiB/s at no extra cost, and you can provision up to 16,000 IOPS and 1,000 MiB/s independently of volume size. gp3 is also approximately 20% less expensive per GB than gp2. By migrating to gp3, the team can right-size volume capacity to actual data needs while independently configuring the IOPS they actually need — eliminating the over-provisioning driven by gp2's tied IOPS-to-size model.

**B is wrong** because io2 volumes are designed for I/O-intensive workloads requiring more than 16,000 IOPS or sub-millisecond latency consistency. They cost significantly more than gp3 per GB and per IOPS. For the described use case (3,000–6,000 IOPS), io2 is overkill and more expensive.

**C is wrong** because increasing gp2 volume size does increase IOPS (3 IOPS/GB) but also increases cost proportionally. It is the exact problem the scenario describes — paying for unnecessary storage capacity just to get IOPS. This approach adds cost rather than reducing it.

**D is wrong** because st1 (Throughput Optimized HDD) volumes are designed for sequential, high-throughput workloads like log processing and big data. They do not support the random I/O patterns typical of production application volumes, and they cannot be used as boot volumes. IOPS performance on st1 is far lower than on gp2 or gp3.
