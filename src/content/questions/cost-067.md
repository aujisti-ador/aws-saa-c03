---
id: "cost-067"
domain: "cost-optimized"
service: "RDS"
difficulty: "medium"
type: "single"
options:
  A: "Multi-AZ DB Instance deployment is always more cost-effective than a Read Replica for high availability"
  B: "A Read Replica costs the same as a Multi-AZ standby but provides both read scaling and failover capability"
  C: "Multi-AZ DB Instance deployment provisions a synchronous standby (not user-accessible for reads) at approximately double the single-AZ cost, while Read Replicas are additional instances you pay for separately and serve read traffic but require manual failover"
  D: "Multi-AZ and Read Replicas are the same price and serve identical purposes in Amazon RDS"
answer: ["C"]
tags: ["rds", "multi-az", "read-replica", "cost-comparison", "high-availability"]
---

A solutions architect is helping a team choose between RDS Multi-AZ and RDS Read Replicas for their PostgreSQL database. The team needs to understand the cost and capability differences before making a decision. The primary workload is write-heavy with some reads, and high availability is required. Which statement MOST accurately describes the cost and capability difference?

### Explanation

**C is correct.** RDS Multi-AZ DB Instance creates a synchronous standby replica in a different AZ that is not accessible for read queries — it exists purely for automatic failover. The cost is approximately 2× the single-AZ price because you are running two instances (primary + standby). Read Replicas are separate RDS instances that you pay for at the standard instance price; they receive data via asynchronous replication and can serve read queries. Read Replicas do not provide automatic failover to replace Multi-AZ — promoting a Read Replica requires a manual (or scripted) process with some downtime.

**A is wrong** because Multi-AZ is not always more cost-effective — it depends on the use case. If the team needs read scaling AND high availability, combining Multi-AZ with Read Replicas may be appropriate despite higher total cost. Cost-effectiveness depends on requirements.

**B is wrong** because Read Replicas do NOT provide automatic failover equivalent to Multi-AZ. RDS Multi-AZ provides automatic failover with typically 60–120 seconds of downtime. Promoting a Read Replica requires manual intervention or custom automation and takes longer. The costs are also different depending on instance size.

**D is wrong** because Multi-AZ and Read Replicas serve fundamentally different purposes (HA vs. read scaling) and are priced differently. Multi-AZ is built into the instance deployment mode; Read Replicas are additional instances billed separately.
