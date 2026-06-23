---
id: "cost-063"
domain: "cost-optimized"
service: "RDS"
difficulty: "medium"
type: "single"
options:
  A: "Migrate the database to Amazon DynamoDB to eliminate RDS costs"
  B: "Purchase RDS Reserved Instances for a 1-year or 3-year term to reduce the hourly database cost"
  C: "Enable RDS Multi-AZ to get redundancy and then purchase Spot Instances for the standby"
  D: "Use RDS Read Replicas in place of Multi-AZ to reduce the instance cost"
answer: ["B"]
tags: ["rds", "reserved-instances", "cost-optimization", "steady-state"]
---

A company runs a production MySQL database on Amazon RDS using a `db.r6g.2xlarge` Multi-AZ instance. The database has been running continuously for two years and the team expects it to remain on RDS with the same instance type for at least another two years. The current On-Demand cost is $0.96 per hour ($8,409 per year for a Multi-AZ configuration). A solutions architect is tasked with reducing this database cost. What is the MOST cost-effective recommendation?

### Explanation

**B is correct.** Amazon RDS Reserved Instances offer significant discounts for 1-year or 3-year term commitments — typically 40–60% off On-Demand pricing for Multi-AZ configurations. For a steady-state production database running 24/7 with a predictable instance type, RDS RIs are the primary cost optimization lever. A 3-year All Upfront RI can reduce costs by up to 60%, saving approximately $5,000–$5,600 per year compared to On-Demand.

**A is wrong** because migrating a relational MySQL database to DynamoDB is not a simple lift-and-shift. DynamoDB is a NoSQL service with a fundamentally different data model. Re-architecting a production relational database to DynamoDB is a major engineering project with high risk and no guaranteed cost savings for relational workloads.

**C is wrong** because RDS does not use EC2 Spot Instances for Multi-AZ standby replicas. The Multi-AZ standby is a managed synchronous replica running on On-Demand pricing. There is no option to use Spot pricing for RDS instances.

**D is wrong** because RDS Read Replicas serve different purposes than Multi-AZ. Multi-AZ provides high availability with automatic failover; Read Replicas provide horizontal read scaling. Using a Read Replica as the only replica eliminates Multi-AZ failover capability, which is an availability compromise. Additionally, Read Replicas are not cheaper than Multi-AZ per instance-hour — you simply pay for an additional replica.
