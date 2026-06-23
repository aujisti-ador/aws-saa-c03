---
id: "perf-001"
domain: "performant"
service: "ElastiCache"
difficulty: "medium"
type: "single"
options:
  A: "Increase the RDS instance size to a larger instance type."
  B: "Add an ElastiCache (Memcached or Redis) caching layer in front of the database."
  C: "Enable RDS read replicas to distribute query load."
  D: "Implement connection pooling using RDS Proxy."
answer: ["B"]
tags: ["elasticache", "caching", "performance", "rds"]
---

A company's e-commerce platform reads product catalog data from Amazon RDS thousands of times per minute. The data changes only once per day when the catalog is updated. The database is under heavy read load and response times are degrading. Which solution MOST improves performance with the LEAST database impact?

### Explanation

**B is correct.** ElastiCache (Redis or Memcached) stores frequently read data in memory, reducing the need to hit the database. Since the catalog data only changes once per day, cache hit rates will be very high. The application reads from the cache first; only on a cache miss does it query RDS. This dramatically reduces RDS load and improves response times by orders of magnitude (sub-millisecond vs tens of milliseconds).

**A is wrong** because scaling the RDS instance up increases capacity but doesn't reduce the *number* of queries — the same read load hits the database. Vertical scaling is also limited, expensive, and requires downtime for some changes.

**C is wrong** because read replicas distribute *query* load but still hit the database for every request. For data that barely changes, a cache is far more efficient. Also, read replicas add replication lag that may cause stale reads.

**D is wrong** because RDS Proxy reduces connection overhead and improves failover behavior but doesn't reduce the number of database queries. It's valuable for Lambda/serverless workloads with many short-lived connections, not for query-volume reduction.
