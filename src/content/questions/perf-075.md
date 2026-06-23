---
id: "perf-075"
domain: "performant"
service: "DynamoDB"
difficulty: "easy"
type: "single"
options:
  A: "Amazon RDS with Multi-AZ enabled for high availability"
  B: "Amazon EFS shared filesystem mounted across all web server instances"
  C: "Amazon DynamoDB with a TTL attribute set on each session item"
  D: "Amazon ElastiCache for Memcached with session replication enabled"
answer: ["C"]
tags: ["dynamodb", "session-state", "stateless", "ttl"]
---

A web application runs across a fleet of EC2 instances behind an Application Load Balancer. The team wants to move user session data out of local instance memory so that any instance can serve any request without sticky sessions. The session data should automatically expire after 30 minutes of inactivity. Which solution is MOST appropriate?

### Explanation

**C is correct.** DynamoDB is the standard AWS recommendation for externalized session state in web applications. Each session is stored as a DynamoDB item with a TTL attribute set to the expiration timestamp. DynamoDB natively deletes items past their TTL value, eliminating the need for application cleanup logic. DynamoDB provides single-digit millisecond latency for session reads and writes, and it scales effortlessly with the number of active sessions.

**A is wrong.** RDS is a relational database designed for structured, relational data with complex queries and transactions. Using RDS for session storage introduces unnecessary schema overhead, connection pooling concerns at scale, and higher cost compared to DynamoDB. RDS Multi-AZ addresses availability, not the session storage pattern itself.

**B is wrong.** EFS is a shared filesystem useful for file storage, not key-value session data. Session lookups on EFS would incur filesystem overhead, lack automatic TTL-based expiration, and introduce unnecessary complexity for what is essentially a key-value lookup.

**D is wrong.** ElastiCache for Memcached is a valid in-memory session store, but Memcached does not support replication — data lost when a node fails is unrecoverable. The question also states "session replication enabled" which is not a Memcached feature. ElastiCache for Redis (not Memcached) supports replication and is a stronger choice for session caching than Memcached.
