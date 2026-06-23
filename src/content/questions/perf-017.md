---
id: "perf-017"
domain: "performant"
service: "RDS"
difficulty: "easy"
type: "single"
options:
  A: "RDS Proxy"
  B: "ElastiCache in front of RDS"
  C: "RDS read replicas"
  D: "Increase RDS instance size"
answer: ["A"]
tags: ["rds", "proxy", "lambda", "connections"]
---

A company's Lambda functions connect to an RDS MySQL database. During traffic spikes, Lambda can launch hundreds of concurrent instances, each opening a new database connection, exhausting the database's connection limit. Which solution addresses this with the LEAST application code changes?

### Explanation

**A is correct.** RDS Proxy sits between Lambda and the database, pooling and sharing connections. Instead of each Lambda instance opening a new connection, they connect to RDS Proxy, which reuses a smaller pool of persistent connections to the database. This reduces connection overhead by up to 97% and requires no code changes beyond pointing the connection string to the proxy endpoint.

**B is wrong** — ElastiCache reduces database reads but doesn't solve the connection exhaustion problem. Lambda functions would still open new connections to RDS for writes and cache misses.

**C is wrong** — read replicas distribute read load but each replica has its own connection limit. Lambda would still exhaust connections on each replica.

**D is wrong** — larger instances support more connections, but this is expensive and doesn't scale well with Lambda's burst concurrency.
