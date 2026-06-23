---
id: "perf-019"
domain: "performant"
service: "ElastiCache"
difficulty: "medium"
type: "single"
options:
  A: "Lazy loading (cache-aside), where the application writes to the cache only after a cache miss."
  B: "Write-through caching, where every database write is simultaneously written to the cache."
  C: "Refresh-ahead caching, where the cache proactively refreshes before TTL expiry."
  D: "Read-through caching, where the cache layer fetches data from the database on a miss."
answer: ["B"]
tags: ["elasticache", "write-through", "lazy-loading", "caching-strategies"]
---

A retail company runs a product-inventory system where stock levels are updated frequently throughout the day. The operations team reports that users occasionally see stale inventory counts because the cache is not updated when the database is written. The team wants to ensure the cache always reflects the latest database state immediately after writes. Which caching strategy BEST addresses this requirement?

### Explanation

**B is correct.** Write-through caching updates the cache at the same time as the database on every write. This eliminates stale reads because the cache and database remain in sync. The trade-off is slightly higher write latency and potential cache pollution (data written but rarely read occupies cache memory), but the requirement to avoid stale reads makes write-through the correct choice.

**A is wrong** because lazy loading populates the cache only after a cache miss occurs. Between a database write and the next cache miss, the cache may serve stale data for an unpredictable window — which is exactly the problem described. Lazy loading tolerates eventual consistency but cannot guarantee freshness immediately after writes.

**C is wrong** because refresh-ahead proactively refreshes cache entries before TTL expires, but it predicts access patterns and may still serve stale data between a write and the next scheduled refresh. It also adds complexity and is not a built-in ElastiCache feature.

**D is wrong** because read-through caching is similar to lazy loading — the cache fetches from the database on a miss, but writes still bypass the cache. Stale data between writes and misses remains a problem.
