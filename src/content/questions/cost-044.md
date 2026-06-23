---
id: "cost-044"
domain: "cost-optimized"
service: "RDS"
difficulty: "hard"
type: "single"
options:
  A: "Stop the RDS Multi-AZ instance during non-business hours; no charges are incurred while the instance is stopped"
  B: "Switch to a single-AZ RDS instance for non-production and enable Multi-AZ only during business hours via a scheduled Lambda function"
  C: "Use RDS Multi-AZ but stop the instance on nights and weekends; storage and I/O charges still apply while stopped, but instance hours are not billed"
  D: "Replace Multi-AZ with a single read replica to provide some redundancy at lower cost for the development environment"
answer: ["C"]
tags: ["rds", "multi-az", "cost-optimization", "stopped-instance", "dev-environment"]
---

A company runs a Multi-AZ Amazon RDS MySQL instance for its development environment. Development work happens Monday through Friday, 9 AM to 6 PM. The team wants to minimize costs while keeping the configuration intact. Which statement about cost optimization for this RDS instance is accurate?

### Explanation

**C is correct.** Amazon RDS allows you to stop a DB instance for up to 7 days at a time. When stopped, you are not charged for DB instance hours, which is the largest cost component. However, storage charges (provisioned storage and any Provisioned IOPS) and backup storage charges continue to accrue while the instance is stopped. This is an important nuance: stopping an instance reduces cost significantly but does not eliminate all charges.

**A is wrong** because stopped RDS instances still incur storage charges. Stating that "no charges are incurred" is factually incorrect. Storage and any PIOPS are still billed when the instance is stopped. An architect who believes all charges stop would be surprised by ongoing storage bills.

**B is wrong** because RDS Multi-AZ cannot be toggled on and off on a schedule via Lambda or any other mechanism quickly enough to be cost-effective. Enabling Multi-AZ requires a modification that may involve brief downtime, and the operation takes time to complete. Scheduling this twice daily would be operationally fragile and likely produces more problems than cost savings.

**D is wrong** because a read replica does not provide the same failover protection as Multi-AZ. A read replica requires manual promotion to become primary if the source fails — it is not automatic failover. For a development environment where some downtime is acceptable, this could work, but it does not "keep the configuration intact" and provides fundamentally different HA semantics than Multi-AZ.
