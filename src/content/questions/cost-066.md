---
id: "cost-066"
domain: "cost-optimized"
service: "ElastiCache"
difficulty: "medium"
type: "single"
options:
  A: "Increase the RDS instance size to handle the read query load at higher throughput"
  B: "Add an Amazon ElastiCache for Redis cluster in front of RDS to cache frequent read results and reduce database query load"
  C: "Create additional RDS Read Replicas to distribute read traffic horizontally"
  D: "Enable RDS Performance Insights to identify slow queries and add database indexes"
answer: ["B"]
tags: ["elasticache", "redis", "rds", "caching", "cost-optimization"]
---

A web application uses Amazon RDS MySQL (db.r6g.4xlarge) to serve a product catalog that contains 50,000 items. Analytics shows that 80% of read queries request the same 500 popular product records, each query taking 5–10 ms on RDS. The database CPU averages 75% during peak hours and the team is considering upgrading to a db.r6g.8xlarge to handle load, which would double the RDS cost. What is the MOST cost-effective solution that also reduces database load?

### Explanation

**B is correct.** Amazon ElastiCache for Redis provides sub-millisecond read latency with an in-memory cache. Since 80% of reads target the same 500 products, a small Redis cluster would achieve very high cache hit rates. Caching these records in Redis offloads the majority of read queries from RDS, likely reducing RDS CPU from 75% to well below 50%, eliminating the need for an instance size upgrade. An ElastiCache `cache.r7g.large` costs significantly less than doubling the RDS instance size, making this a cost-effective and performance-improving solution.

**A is wrong** because upgrading the RDS instance doubles the database cost without addressing the root cause — redundant repeated queries for the same data. The application pattern (80% cache-friendly reads) is ideal for a caching layer, not raw database compute scaling.

**C is wrong** because RDS Read Replicas add cost (approximately equal to another RDS instance per replica) and require application-level routing logic. For a read workload where 80% of queries hit the same 500 records, caching is far more efficient. Replicas also do not reduce overall RDS licensing and compute cost — they add to it.

**D is wrong** because Performance Insights and indexing address slow query optimization, not throughput saturation from repeated identical queries. The queries are already fast (5–10 ms). The problem is volume — thousands of identical queries for the same popular products overwhelming the database. Caching eliminates the redundant work at its source.
