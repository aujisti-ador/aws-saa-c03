---
title: "ElastiCache: Redis & Memcached"
order: 0
topicTitle: "Amazon ElastiCache"
topicDomain: "performant"
topicService: "ElastiCache"
topicOrder: 9
topicSummary: "Redis vs Memcached decision, caching strategies, replication, Multi-AZ, and when to use ElastiCache on the exam."
topicTags: ["elasticache", "redis", "memcached", "caching", "lazy-loading", "write-through", "cluster"]
---

## Overview

Amazon ElastiCache provides fully managed in-memory data stores with sub-millisecond latency. It sits in front of your primary database to reduce read load and improve response times.

Two engines are available: **Redis** and **Memcached**. Choosing between them is a core exam skill.

---

## Redis vs Memcached — Full Comparison

| Feature | Redis | Memcached |
|---|---|---|
| **Persistence** | Yes (RDB snapshots, AOF logging) | **No** — cache only, lost on restart |
| **Replication** | Yes — primary + up to 5 read replicas | **No** — no replication |
| **Multi-AZ failover** | Yes — automatic failover with standby | **No** |
| **Clustering / sharding** | Yes — Cluster Mode Enabled (up to 500 nodes) | Yes — multi-node but simpler, no HA |
| **Backup and restore** | Yes (RDB snapshots) | **No** |
| **Data structures** | Rich: strings, hashes, lists, sets, sorted sets, streams, geospatial | Simple key-value (strings only) |
| **Pub/Sub messaging** | Yes | No |
| **Lua scripting** | Yes | No |
| **Transactions** | Yes (MULTI/EXEC) | No |
| **Geospatial** | Yes (GEOADD, GEODIST, GEORADIUS) | No |
| **Streams** | Yes (XADD, XREAD) | No |
| **Sorted sets / leaderboards** | Yes (ZADD, ZRANGEBYSCORE) | No |
| **Multi-threading** | No (single-threaded event loop) | Yes (multi-threaded) |
| **Session store** | Yes (recommended) | Yes (basic) |
| **TLS in transit** | Yes | Yes |
| **Auth (Redis AUTH)** | Yes | No |

**EXAM RULE:** Use Redis unless the scenario explicitly says "simple caching," "no persistence needed," "no replication needed," and "multi-threaded performance" — that combination points to Memcached.

**In practice:** Memcached is almost always wrong on the SAA-C03 exam. Redis handles every advanced feature.

---

## Redis Cluster Architecture

### Cluster Mode Disabled

- **Single shard** — one primary node plus up to **5 read replicas**
- Multi-AZ with automatic failover (replica promotes to primary)
- Vertical scaling (change node type)
- Best for: datasets that fit on a single node, simple HA requirements
- Data limit: constrained by single node memory

### Cluster Mode Enabled

- Data **partitioned (sharded) across multiple shards** using hash slots (0–16383)
- Up to **500 nodes** total (up to **90 shards**, each with up to 6 nodes — 1 primary + 5 replicas)
- Horizontal scaling — add shards to increase capacity
- Automatic rebalancing of hash slots when adding/removing shards
- Best for: datasets exceeding single-node memory, very high write throughput
- Multi-AZ per shard — each shard has its own primary and replicas

| Feature | Cluster Mode Disabled | Cluster Mode Enabled |
|---|---|---|
| Shards | 1 | Up to 90 |
| Max nodes | 6 (1 primary + 5 replicas) | Up to 500 |
| Scaling type | Vertical | Horizontal |
| Data distribution | Single shard | Hash-slot partitioned |
| Use case | Moderate scale | Large-scale, TB+ datasets |

**EXAM TRAP:** If a question mentions sharding or distributing data across multiple cache nodes for massive scale, the answer is **Redis Cluster Mode Enabled**, not Memcached.

---

## Caching Strategies

### 1. Lazy Loading (Cache-Aside) — Most Common

**Flow:**
1. Application checks cache for the item
2. **Cache hit**: return cached data (fast path)
3. **Cache miss**: read from DB, write result to cache, return data to caller

**Pros:**
- Only caches data that is actually requested
- Cache failure doesn't break the app (just slower — falls back to DB)
- Cache is lean (no unused data)

**Cons:**
- **Cache miss penalty**: 3 network calls (check cache → read DB → write cache)
- **Stale data**: cache can hold outdated values until TTL expires
- **Cold start**: empty cache on first deployment means all misses

**Best for:** Read-heavy workloads with acceptable staleness. Always add TTL.

---

### 2. Write-Through — Keeps Cache Fresh

**Flow:**
1. Application writes to DB
2. Simultaneously write to cache

**Pros:**
- Cache is **always up-to-date** — no stale data
- No cache miss on freshly written items

**Cons:**
- **Write penalty**: 2 write operations per update (DB + cache)
- **Cache churn**: data written to cache may never be read (wasted memory)
- Higher write latency

**Best for:** Write-heavy scenarios where read freshness is critical.

---

### 3. Write-Behind (Write-Back) — Async Persistence

**Flow:**
1. Application writes to cache only
2. Cache asynchronously flushes to DB

**Pros:**
- Lowest write latency (just one cache write)
- Absorbs write spikes

**Cons:**
- **Risk of data loss** if cache node fails before flush
- More complex implementation

**Best for:** Write-intensive scenarios where occasional data loss is acceptable (rarely tested on SAA-C03).

---

### 4. Read-Through

**Flow:**
1. Application reads from cache
2. On cache miss, the **cache itself** fetches from DB and populates itself

**Difference from Lazy Loading:** The cache — not the application — handles the DB lookup on a miss.

**Best for:** When you want to simplify application code; less common in practice.

---

### Strategy Comparison Table

| Strategy | Cache Freshness | Write Cost | Read Cost (miss) | Stale Data Risk |
|---|---|---|---|---|
| Lazy Loading | May be stale | Low (only on miss) | High (3 ops) | Yes |
| Write-Through | Always fresh | High (2 ops always) | Low | No |
| Write-Behind | Near-fresh | Lowest (1 op) | Low | Low (but loss risk) |
| Read-Through | May be stale | Low | Medium | Yes |

---

## TTL (Time To Live)

- Sets an expiration on cached items
- Prevents indefinitely stale data in Lazy Loading
- Prevents cache from growing without bound (memory management)
- TTL is a key-level setting in Redis (`EXPIRE`, `SETEX`)
- **Always use TTL with Lazy Loading** to ensure eventual consistency

---

## Session Store Pattern

ElastiCache Redis is the canonical AWS answer for session storage in stateless multi-tier applications.

**Pattern:**
1. User logs in → session data written to Redis with TTL
2. Session ID returned to client (cookie)
3. Any EC2 instance in the Auto Scaling group can retrieve session from Redis
4. No sticky sessions needed on the ALB
5. If EC2 instance terminates, session data is safe in Redis

**Benefits:**
- Enables stateless EC2 fleet behind ALB
- Sessions survive EC2 instance replacement
- Horizontal scaling without session affinity issues

**EXAM TRAP:** Session management questions where "any EC2 instance needs to serve any user" → answer is **ElastiCache Redis** as a central session store.

---

## Redis Sorted Sets (Leaderboards)

Redis sorted sets are a first-class data structure for real-time ranking.

**Key Commands:**
- `ZADD leaderboard 1000 "user123"` — add or update score
- `ZRANGEBYSCORE leaderboard 0 +inf WITHSCORES` — get all by score ascending
- `ZREVRANGEBYSCORE leaderboard +inf 0 LIMIT 0 10` — top 10 descending
- `ZRANK leaderboard "user123"` — get rank of a specific user

**Properties:**
- Unique members (no duplicates)
- Ordered by score automatically
- Sub-millisecond operations
- Atomic updates

**EXAM PATTERN:** "Real-time leaderboard," "gaming rankings," "top-N users by score" → answer is **ElastiCache Redis Sorted Sets**.

---

## Redis Pub/Sub

- Redis acts as a message broker for real-time messaging
- Publishers send messages to channels; subscribers receive them
- **Not persistent** — messages not stored; if subscriber is offline, messages are lost
- Use cases: real-time notifications, chat applications, live feed updates

**EXAM TRAP:** Redis Pub/Sub is NOT a durable message queue. For durability and guaranteed delivery, use SQS or SNS. For fan-out with persistence, use SNS + SQS.

---

## Security

### Encryption

| Feature | Details |
|---|---|
| In-transit encryption | TLS/SSL (must be enabled at cluster creation) |
| At-rest encryption | AES-256 via AWS KMS (Redis only) |
| Redis AUTH | Password-based auth command (set at creation) |

### Network Security

- ElastiCache runs **inside your VPC** — no public internet access
- Access controlled via **Security Groups**
- Redis port: **6379** (must allow inbound from application SG)
- Memcached port: **11211** (must allow inbound from application SG)
- Cannot be made publicly accessible (by design)

---

## ElastiCache Global Datastore (Redis)

- Cross-region replication for Redis clusters
- One primary region (read + write) + up to 2 secondary regions (read only)
- Replication lag: typically < 1 second
- Failover to secondary region: < 1 minute
- Use cases: global low-latency reads, cross-region DR for Redis

**EXAM TRAP:** Global Datastore is Redis only. Memcached does not support cross-region replication.

---

## When to Use ElastiCache on the Exam

| Scenario | ElastiCache Answer |
|---|---|
| "Database is bottleneck; mostly reads; same data read repeatedly" | Add ElastiCache (Lazy Loading) |
| "Need to store user sessions across stateless EC2 fleet" | ElastiCache Redis session store |
| "Real-time leaderboard/ranking" | ElastiCache Redis Sorted Sets |
| "Fan-out real-time notifications to many subscribers" | ElastiCache Redis Pub/Sub |
| "Need to rate-limit API requests" | ElastiCache Redis (atomic INCR with TTL) |
| "Need sub-millisecond read latency" | ElastiCache Redis (or DAX for DynamoDB) |
| "Simple caching, no HA, no persistence, multi-threaded" | ElastiCache Memcached |
| "Cache with persistence + HA + failover" | ElastiCache Redis |

---

## ElastiCache vs DAX — Which Cache?

| Attribute | ElastiCache | DAX |
|---|---|---|
| Data source | Any (RDS, DynamoDB, application-computed) | **DynamoDB only** |
| Integration | Application-level (app writes cache logic) | **Transparent** (drop-in DynamoDB replacement) |
| Consistency | Depends on strategy | Eventually consistent (cached items) |
| Strongly consistent reads | Yes (app bypasses cache) | No — always returns cache |
| Use case | General-purpose | DynamoDB read acceleration |

**EXAM TRAP:** If the question mentions DynamoDB and caching → **DAX**. If it mentions RDS, general DB, or session store → **ElastiCache**.

---

## Key Numbers to Memorize

| Item | Value |
|---|---|
| Redis Cluster Mode Disabled max replicas | 5 replicas |
| Redis Cluster Mode Enabled max shards | 90 shards |
| Redis Cluster Mode Enabled max nodes | 500 nodes |
| Redis port | **6379** |
| Memcached port | **11211** |
| Global Datastore secondary regions | Up to 2 |
| Global Datastore replication lag | < 1 second |
| Global Datastore failover | < 1 minute |

---

## Common Exam Scenarios

**Scenario: RDS database is overloaded with read queries; same product catalog queried thousands of times per second**
Answer: Add ElastiCache Redis with Lazy Loading. Cache product catalog with appropriate TTL.

**Scenario: Web application is stateful; EC2 instances store session data locally; Auto Scaling causes users to lose sessions**
Answer: Move sessions to ElastiCache Redis. All EC2 instances share the same Redis cluster. Remove sticky sessions from ALB.

**Scenario: Gaming app needs to display real-time leaderboard with rankings updated every second**
Answer: ElastiCache Redis Sorted Sets. ZADD to update scores; ZREVRANGE to display top-N.

**Scenario: Need to cache data but also ensure cache survives a node failure without data loss**
Answer: ElastiCache Redis with Multi-AZ and AOF persistence enabled. Memcached cannot do this.

**Scenario: Need to distribute cached data across many nodes to handle 10TB dataset**
Answer: ElastiCache Redis with Cluster Mode Enabled. Horizontal sharding across up to 90 shards.

**Scenario: Need lowest-latency reads from DynamoDB**
Answer: DAX (not ElastiCache — DAX is DynamoDB-specific).

---

## Exam Traps Summary

| Trap | Correct Answer |
|---|---|
| Memcached supports replication and HA | FALSE — Memcached has no replication |
| Use Memcached for persistence | FALSE — Memcached has no persistence |
| ElastiCache replaces the database | FALSE — it is a cache layer; RDS/DynamoDB is still the source of truth |
| DAX is a general-purpose cache | FALSE — DAX is DynamoDB-specific only |
| Redis Cluster Mode Disabled supports sharding | FALSE — sharding requires Cluster Mode Enabled |
| ElastiCache can be accessed from the public internet | FALSE — it runs in VPC, no public access |
| Write-Through eliminates stale data | TRUE — but adds write cost and cache churn |
| Lazy Loading has no stale data risk | FALSE — stale data is the main downside of Lazy Loading |
| ElastiCache Redis supports strongly consistent reads | Depends — bypassing cache and reading DB directly is "strongly consistent," but cached reads are eventual |
| Memcached supports Pub/Sub | FALSE — Pub/Sub is Redis only |
