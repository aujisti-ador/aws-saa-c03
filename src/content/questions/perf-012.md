---
id: "perf-012"
domain: "performant"
service: "ElastiCache"
difficulty: "medium"
type: "single"
options:
  A: "ElastiCache Redis with session data stored as key-value pairs."
  B: "EBS volumes shared between instances using Multi-Attach."
  C: "DynamoDB with session data stored as items."
  D: "Store sessions in cookies on the client side."
answer: ["A"]
tags: ["elasticache", "redis", "session", "stateless"]
---

A company's web application uses an Auto Scaling group with sticky sessions on the ALB. When instances are terminated during scale-in, users lose their session data. Which solution enables stateless instances while preserving user sessions?

### Explanation

**A is correct.** Storing session data in ElastiCache (Redis) externalizes sessions from the web instances. Any instance can serve any user by reading the session from Redis. This makes instances stateless — scale in/out freely without losing sessions. Redis provides sub-millisecond reads and supports TTL for automatic session expiry.

**B is wrong** — EBS Multi-Attach is limited to io1/io2 volumes in the same AZ, requires cluster-aware file systems, and is not suitable for session management.

**C is wrong** — DynamoDB can store sessions but has higher latency than ElastiCache (milliseconds vs microseconds). For high-traffic session stores, ElastiCache is more performant.

**D is wrong** — client-side cookies have size limits (4KB), security concerns (data exposure, tampering), and increase request/response sizes for every HTTP request.
