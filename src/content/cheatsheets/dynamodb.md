---
title: "DynamoDB Cheatsheet"
domain: "performant"
order: 7
summary: "Capacity modes, GSI/LSI, DAX, Streams, Global Tables, TTL — DynamoDB quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| Max item size | 400 KB |
| Max partition key per LSI | 10 GB |
| GSIs per table | 20 |
| LSIs per table | 5 (defined at table creation; cannot add later) |
| Projected attributes per index | Unlimited |
| DynamoDB Streams retention | 24 hours |
| Global Tables — require | DynamoDB Streams enabled |
| TTL — precision | Within ~48 hours of expiry time (eventual process) |
| On-Demand mode max throughput | 40,000 RCU / 40,000 WCU per table (default) |
| Partition key cardinality | Higher = better distribution |
| Max batch write items | 25 items per BatchWriteItem call |
| Max batch read items | 100 items per BatchGetItem call |
| Max item collection size (LSI) | 10 GB per partition key value |
| Transactional API limit | 100 unique items per transaction |
| DynamoDB table count per account | 2,500 per region |

---

## RCU and WCU Formulas

| Operation | Formula | Example |
|---|---|---|
| Strongly consistent read | 1 RCU per 4 KB (round up) | 8 KB item → 2 RCU |
| Eventually consistent read | 0.5 RCU per 4 KB (1 RCU per 8 KB) | 8 KB item → 1 RCU |
| Transactional read | 2 RCU per 4 KB | 8 KB item → 4 RCU |
| Write | 1 WCU per 1 KB (round up) | 3.5 KB item → 4 WCU |
| Transactional write | 2 WCU per 1 KB | 3.5 KB item → 8 WCU |

**Calculation tip:** Always round up to the nearest whole unit boundary. A 4.1 KB item costs 2 RCU for strongly consistent reads.

---

## GSI vs LSI

| Feature | GSI (Global Secondary Index) | LSI (Local Secondary Index) |
|---|---|---|
| Creation time | Anytime (create/delete on existing table) | At table creation ONLY |
| Partition key | Different from table's partition key | Same as table's partition key |
| Sort key | Optional | Required (different from table sort key) |
| Consistency | Eventually consistent only | Strongly consistent available |
| RCU/WCU | Own separate throughput allocation | Shares table's throughput |
| Data scope | Entire table (global) | Same partition key (local) |
| Item collection size limit | None | 10 GB per partition key value |
| Use case | Query by alternate attribute | Query within a partition by different sort order |

**GSI throttling:** If GSI WCU is insufficient, the main table writes can be throttled (backpressure). Monitor GSI WCU independently.

---

## Capacity Modes

| Feature | Provisioned | On-Demand |
|---|---|---|
| Pricing model | Pay for provisioned RCU/WCU | Pay per request |
| Auto Scaling | Yes (set min/max, target utilization) | Automatic (instant, no configuration) |
| Cost at steady traffic | Lower | Higher |
| Cost at unpredictable/spiky traffic | Higher (over-provision) | Lower |
| Burst capacity | Yes (some burst above provisioned) | Built-in |
| Switch between modes | Once per 24 hours | Once per 24 hours |
| Best for | Predictable, steady workloads | Variable, unpredictable, new tables |

---

## DAX vs ElastiCache

| Feature | DAX (DynamoDB Accelerator) | ElastiCache |
|---|---|---|
| Purpose | DynamoDB-specific in-memory cache | General-purpose cache (Redis/Memcached) |
| Cache type | Write-through (immediate consistency) | Lazy loading or write-through |
| Latency reduction | From milliseconds to microseconds | Depends on application cache strategy |
| Integration | Transparent API compatibility with DynamoDB SDK | Requires application code changes |
| DynamoDB strongly consistent reads | Not cached (bypass DAX) | N/A |
| Use case | Read-heavy DynamoDB; frequently accessed items | Sessions, leaderboards, complex data structures, pub/sub |
| Cluster HA | Multi-node cluster with primary + replicas | Multi-AZ cluster with automatic failover |
| Supports Streams | No | N/A |

**DAX does NOT cache strongly consistent reads** — those are always sent directly to DynamoDB.

---

## DynamoDB Streams

| Feature | Detail |
|---|---|
| Retention | 24 hours only |
| Data records | NEW_IMAGE, OLD_IMAGE, NEW_AND_OLD_IMAGES, KEYS_ONLY |
| Integration | Lambda (event source mapping), Kinesis adapter |
| Order guarantee | Within a partition key — strictly ordered |
| Use case | Trigger Lambda on change, cross-region replication, audit |
| Global Tables | Streams must be enabled; Global Tables uses streams for replication |

---

## Global Tables

| Feature | Detail |
|---|---|
| Requirement | DynamoDB Streams must be enabled |
| Replication | Active-active multi-region (can write to any region) |
| Consistency | Eventually consistent across regions |
| Conflict resolution | Last-writer-wins (based on timestamp) |
| Use case | Global low-latency reads AND writes; multi-region HA |
| Version | v2 (2019) recommended — no custom replication Lambda needed |

---

## Table Keys and Indexes

**Primary Key options:**
- **Partition key only (simple):** Each item identified by partition key. Values must be unique.
- **Partition key + sort key (composite):** Partition key can repeat; combination must be unique. Enables range queries.

**Access patterns to index types:**
- Query by attribute not in primary key → GSI
- Query within same partition by different sort → LSI
- Scan entire table (expensive) → consider restructuring or use Athena

---

## TTL (Time to Live)

- TTL attribute must be a **Unix epoch timestamp (number type)**.
- DynamoDB deletes expired items **within ~48 hours** — not immediately.
- Deleted items appear in DynamoDB Streams (if enabled) with event name `REMOVE`.
- TTL deletes do NOT consume WCU.
- Filter expired items in your application code if the 48-hour window causes issues.

---

## Exam Traps

- **LSI must be created at table creation** — you cannot add an LSI later. GSIs can be added anytime.
- **LSI has a 10 GB per partition key value limit.** Exceeding this causes `ItemCollectionSizeLimitExceededException`.
- **GSI does not support strongly consistent reads.** If you need strongly consistent reads on a non-primary key, restructure primary key.
- **DAX does not cache strongly consistent reads.** Those bypass DAX entirely.
- **DynamoDB Streams retention is 24 hours.** Missed events cannot be replayed after 24 hours.
- **Global Tables require Streams enabled** — enabling Streams is a prerequisite, not automatic.
- **Transactional reads/writes cost 2x** the normal RCU/WCU — factor this into capacity planning.
- **On-Demand and Provisioned modes can only be switched once per 24 hours.**
- **TTL deletes are eventually processed** — not immediate. Your app must filter expired items if needed.
- **WCU is per 1 KB, RCU is per 4 KB** — common exam trick to confuse the two.
- **BatchWriteItem cannot update items** — only put or delete. Use UpdateItem for updates.
- **Hot partition problem:** If all writes go to one partition key, throughput is limited to that partition's capacity. Use high-cardinality partition keys or add a random suffix.
- **DynamoDB is serverless** — no cluster to manage. On-Demand mode scales with no capacity management.
- **Global Tables conflict resolution is last-writer-wins** — not application-defined conflict resolution.
