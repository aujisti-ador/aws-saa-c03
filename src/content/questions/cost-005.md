---
id: "cost-005"
domain: "cost-optimized"
service: "RDS"
difficulty: "medium"
type: "single"
options:
  A: "Use RDS Multi-AZ to share the load between primary and standby."
  B: "Add RDS read replicas to offload reporting queries from the primary."
  C: "Enable RDS Performance Insights to identify and fix slow queries."
  D: "Upgrade to a larger RDS instance type."
answer: ["B"]
tags: ["rds", "read-replica", "cost", "reporting"]
---

A company's RDS MySQL primary instance is heavily loaded by both transactional writes and large analytical reporting queries run by the business team. The team wants to reduce load on the primary instance in the most cost-effective way. Which solution BEST achieves this?

### Explanation

**B is correct.** RDS Read Replicas use asynchronous replication to maintain copies of the primary database that can serve read-only queries. Directing reporting/analytical queries to a read replica removes that load from the primary — the primary only handles writes and latency-sensitive reads. This is significantly cheaper than scaling up the primary instance. You can even create a read replica with a larger instance type optimized for analytics.

**A is wrong** because RDS Multi-AZ standby instances do NOT serve read traffic — they are passive standbys only for failover. This is a common exam trap. If you need the standby to serve reads, you need Aurora read replicas (for Aurora) or standard RDS read replicas (for non-Aurora RDS).

**C is wrong** because Performance Insights is a monitoring/diagnostics tool that helps identify slow queries — it doesn't reduce load by itself. Fixing slow queries helps but doesn't scale the system for sustained dual workloads.

**D is wrong** because scaling up the instance handles more load but is more expensive than adding a read replica. It also doesn't address the root issue of two different workloads competing for resources.
