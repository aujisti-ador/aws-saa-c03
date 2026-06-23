---
id: "perf-018"
domain: "performant"
service: "ElastiCache"
difficulty: "medium"
type: "single"
options:
  A: "ElastiCache for Redis with a sorted set data structure."
  B: "ElastiCache for Memcached with consistent hashing across multiple nodes."
  C: "ElastiCache for Redis with the lazy loading caching strategy."
  D: "ElastiCache for Memcached with write-through caching."
answer: ["A"]
tags: ["elasticache", "redis", "memcached", "use-cases"]
---

A gaming company stores player leaderboard data that must be queried in real time. The application needs to retrieve the top 100 players ranked by score and update individual player scores atomically. The data must persist across cache node restarts. Which ElastiCache configuration BEST satisfies these requirements?

### Explanation

**A is correct.** ElastiCache for Redis natively supports sorted sets (ZSET), which store members with scores and allow O(log N) rank queries. Commands like `ZRANGE`, `ZREVRANGE`, and `ZADD` handle leaderboard operations atomically. Redis also supports persistence (RDB snapshots and AOF logging), so data survives node restarts — a requirement Memcached cannot meet.

**B is wrong** because Memcached is a simple key-value cache with no native data structures. It cannot natively rank members by score; implementing a leaderboard on top of Memcached would require application-level sorting on every read, which is inefficient. Memcached also has no persistence mechanism.

**C is wrong** because lazy loading is a caching *strategy* (load data on cache miss), not a feature that enables sorted-set operations or persistence. The question asks about the right ElastiCache engine and data structure, not the cache-population pattern.

**D is wrong** because Memcached does not support write-through natively, and even if write-through were applied, Memcached still lacks sorted-set structures and persistence. This option combines two incorrect elements.
