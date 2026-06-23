---
id: "cost-053"
domain: "cost-optimized"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "Migrate workloads to AWS Graviton3 (c7g/m7g) instances to achieve better price-performance"
  B: "Purchase All Upfront 3-year Standard Reserved Instances for all existing x86 instances"
  C: "Enable Enhanced Networking and place instances in a placement group to reduce latency costs"
  D: "Migrate workloads to dedicated hosts to consolidate licensing costs"
answer: ["A"]
tags: ["graviton", "arm64", "price-performance", "ec2"]
---

A SaaS company runs containerized application services on fleets of `c5.xlarge` and `m5.xlarge` EC2 instances. The applications are stateless, horizontally scalable, and built on Java and Go — both of which have excellent ARM64 support. The CTO wants to reduce compute costs by at least 30% without extending commitment terms or making long-term reservations. The engineering team benchmarked their workloads and confirmed equivalent or better performance on ARM-based instances. Which approach meets the cost reduction target with the least financial commitment?

### Explanation

**A is correct.** AWS Graviton3-based instances (such as `c7g` and `m7g`) deliver approximately 40% better price-performance compared to equivalent x86 Intel instances on a per-vCPU basis. Because Java (via Amazon Corretto or OpenJDK) and Go both have mature ARM64 support and the workloads are containerized, migration is straightforward. This achieves the 30%+ cost reduction target immediately without any multi-year reservation commitment.

**B is wrong** because All Upfront 3-year Standard RIs do achieve the highest discount (up to 72%) but require a large upfront capital payment and lock the company into a specific instance type for 3 years. The scenario explicitly states the goal of avoiding long-term commitments. Additionally, RIs on the current (x86) instance types would block a future Graviton migration.

**C is wrong** because Enhanced Networking and placement groups are performance optimizations for latency and throughput — they do not reduce EC2 hourly instance pricing. There is no "latency cost" that placement groups eliminate from a billing perspective.

**D is wrong** because Dedicated Hosts are used to bring existing per-socket or per-core software licenses (such as Windows Server or SQL Server) to AWS. They typically cost more than shared tenancy and do not provide a general compute cost reduction for containerized Java/Go workloads that have no host-level licensing requirements.
