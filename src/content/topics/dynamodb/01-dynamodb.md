---
title: "Amazon DynamoDB"
order: 0
topicTitle: "Amazon DynamoDB"
topicDomain: "performant"
topicService: "DynamoDB"
topicOrder: 8
topicSummary: "DynamoDB table design, capacity modes, GSIs, streams, DAX, global tables, and exam-critical patterns."
topicTags: ["dynamodb", "nosql", "partition-key", "gsi", "lsi", "streams", "dax", "global-tables"]
---

## Core Concepts

DynamoDB is a fully managed, serverless NoSQL database. It provides single-digit millisecond latency at any scale. There are no servers to manage, no schema to define beyond the primary key.

### Table Structure

| Component | Description |
|---|---|
| **Table** | Top-level container. No joins across tables. No fixed schema. |
| **Item** | A single record (equivalent to a row). Maximum size: **400 KB** |
| **Attribute** | A name-value pair within an item (equivalent to a column). Schema-free. |
| **Partition Key (PK)** | Required. Hash of partition key determines which partition stores the item. |
| **Sort Key (SK)** | Optional. Combined with PK to form a composite primary key. Enables range queries. |

**Example:** Table `Orders` with PK=`customerId`, SK=`orderDate#orderId` — allows querying all orders for a customer sorted by date.

**EXAM TRAP:** DynamoDB has a hard item size limit of **400 KB**. Items exceeding this must be split or use S3 for large payloads.

---

## Partition Key Design

The partition key is the single most important design decision in DynamoDB.

### Good vs Bad Partition Keys

| Pattern | Quality | Reason |
|---|---|---|
| User ID (UUID) | Good | High cardinality, even distribution |
| Product ID | Good | High cardinality |
| Date (YYYY-MM-DD) | Bad | Low cardinality → hot partition, all writes on the same date go to same partition |
| Status (ACTIVE/INACTIVE) | Bad | Only 2 values → extreme hot partitions |
| Sequential counter (1, 2, 3...) | Bad | Sequential writes → always on the same partition |
| Country code | Bad | Popular countries get vastly more writes |

### Strategies for Write-Heavy Scenarios

- **Add random suffix**: append a random number (1–10) to the partition key, then aggregate on read
- **Add date/time prefix**: distribute writes across time-based partitions
- **Composite key**: combine multiple attributes to increase cardinality
- **Write sharding**: artificially add a shard number to distribute hot items

**EXAM TRAP:** A single partition can handle up to 1,000 WCU and 3,000 RCU. Exceeding this causes throttling. Hot partitions are the most common DynamoDB performance issue.

---

## Read/Write Capacity Modes

### Provisioned vs On-Demand

| Feature | Provisioned | On-Demand |
|---|---|---|
| Pricing model | Pay per provisioned RCU/WCU | Pay per request |
| Cost comparison | Cheaper if traffic is predictable | ~2x cost per request vs provisioned |
| Capacity planning | Required (can use Auto Scaling) | None |
| Best for | Predictable, steady workloads | Spiky, unpredictable, new applications |
| Throttling | Yes (if exceed provisioned capacity) | No throttling (up to account limits) |
| Switch frequency | Can switch modes **twice per day** | Can switch modes twice per day |

### Capacity Math

**Read Capacity Units (RCU):**
- 1 RCU = **1 strongly consistent read/second** for items up to **4 KB**
- 1 RCU = **2 eventually consistent reads/second** for items up to **4 KB**
- Transactional reads cost **2x RCU**

**Write Capacity Units (WCU):**
- 1 WCU = **1 write/second** for items up to **1 KB**
- Transactional writes cost **2x WCU**

### Worked Examples

| Scenario | Calculation |
|---|---|
| 10 strongly consistent reads/sec of 6 KB items | ⌈6/4⌉ × 10 = **20 RCU** |
| 10 eventually consistent reads/sec of 6 KB items | ⌈6/4⌉ × 10 / 2 = **10 RCU** |
| 10 transactional reads/sec of 6 KB items | ⌈6/4⌉ × 10 × 2 = **40 RCU** |
| 10 writes/sec of 2 KB items | ⌈2/1⌉ × 10 = **20 WCU** |
| 10 transactional writes/sec of 2 KB items | ⌈2/1⌉ × 10 × 2 = **40 WCU** |

---

## Consistency Models

| Model | RCU Cost | Staleness | How to Request |
|---|---|---|---|
| Eventually consistent (default) | 0.5 RCU per read | May read slightly stale data (up to ~1 second old) | Default behavior |
| Strongly consistent | 1 RCU per read | Always reads latest committed data | Set `ConsistentRead=true` |
| Transactional | 2 RCU per read | Atomic, all-or-nothing | Use `TransactGetItems` |

**EXAM TRAP:** GSI (Global Secondary Index) supports **eventually consistent reads only**. You cannot perform strongly consistent reads on a GSI.

---

## Local Secondary Index (LSI)

- Alternate **sort key** with the **same partition key** as the table
- Must be created **at table creation time** — cannot add or remove later
- Maximum **5 LSIs** per table
- **Shares the table's RCU/WCU** — no separate throughput
- Maximum **10 GB** of data per partition key value (enforced at storage level)
- Supports both strongly consistent and eventually consistent reads (unlike GSI)

**Use case:** Query by the same user but using a different sort key (e.g., sort orders by total_amount instead of order_date).

**EXAM TRAP:** LSI must be created at table creation. If you forget and need one later, you must recreate the table.

---

## Global Secondary Index (GSI)

- Completely **different partition key** (and optional sort key) from the base table
- Can be **created or deleted at any time** (unlike LSI)
- Maximum **20 GSIs** per table
- Has its **own provisioned RCU/WCU** independent of the table
- **Eventually consistent reads only** — no strongly consistent reads on GSI
- GSI can span all partitions of the base table
- If GSI write capacity is throttled, the base table writes are also throttled

**Use case:** "The app queries by email but PK is userId" → create a GSI with email as partition key.

### LSI vs GSI Comparison

| Feature | LSI | GSI |
|---|---|---|
| Partition key | Same as table | Any attribute |
| Sort key | Different from table | Any attribute |
| Create time | **Table creation only** | **Any time** |
| Throughput | Shared with table | **Own capacity** |
| Max per table | 5 | 20 |
| Consistency | Strong or eventual | **Eventual only** |
| Data limit | 10 GB per PK value | No limit |

---

## DynamoDB Streams

Ordered sequence of item-level modifications (INSERT, MODIFY, REMOVE) in a DynamoDB table.

### Key Facts

- Retention: **24 hours**
- Shard-based (similar to Kinesis Data Streams)
- **Required for Global Tables** — Global Tables use Streams internally for cross-region replication
- Triggers **Lambda** via event source mapping (Lambda polls the stream)
- Stream record views:
  - `KEYS_ONLY` — only the PK and SK of the changed item
  - `NEW_IMAGE` — full item after the change
  - `OLD_IMAGE` — full item before the change
  - `NEW_AND_OLD_IMAGES` — both before and after (most useful for auditing)

### Use Cases

- Trigger Lambda on data changes (notifications, downstream processing)
- Cross-region replication (used internally by Global Tables)
- Analytics and audit trail
- Search index synchronization (DynamoDB → OpenSearch)
- Event-driven microservices

---

## DynamoDB Accelerator (DAX)

DAX is a fully managed, in-memory cache for DynamoDB. It provides microsecond read latency (10x improvement over DynamoDB's millisecond latency).

### Architecture

- Runs as a **cluster in your VPC** (primary node + read replicas)
- **Write-through cache**: writes go to both DAX and DynamoDB simultaneously
- **Item cache**: caches individual item reads (GetItem, BatchGetItem)
- **Query cache**: caches query and scan results
- Cache TTL configurable per cache type

### DAX Decision Table

| Scenario | Use DAX? |
|---|---|
| Read-heavy with repeated reads of same items | **Yes** |
| Hot key problem (same item read frequently) | **Yes** |
| Write-heavy workload | **No** — DAX does not accelerate writes |
| Strongly consistent reads required | **No** — DAX returns cached data (eventually consistent) |
| Financial transactions (need strong consistency) | **No** — use DynamoDB directly |
| Sub-millisecond latency requirement | **Yes** |

### DAX vs ElastiCache

| Feature | DAX | ElastiCache |
|---|---|---|
| Purpose | DynamoDB-specific cache | General-purpose cache (any DB) |
| Integration | Transparent DynamoDB API replacement | Application must handle cache logic |
| Use case | DynamoDB read acceleration | Any read-heavy DB or session store |

**EXAM TRAP:** DAX is for **DynamoDB only**. It is NOT a general-purpose cache. For caching RDS or other data sources, use ElastiCache.

**EXAM TRAP:** DAX does NOT help with write-heavy workloads. It is a read cache.

---

## Global Tables

Multi-region, multi-active (active-active) replication with sub-second latency.

### Key Facts

- Write to **any region** — changes replicate to all other regions
- **Requires DynamoDB Streams** to be enabled
- Conflict resolution: **last-write-wins** (based on timestamp)
- Replication lag: **~1 second** across regions
- Each regional table is both readable and writable
- Use case: globally distributed apps needing low-latency reads and writes from multiple continents

### Global Tables vs Aurora Global Database

| Feature | DynamoDB Global Tables | Aurora Global Database |
|---|---|---|
| DB type | NoSQL | Relational (MySQL/PostgreSQL) |
| Write regions | **All regions** (active-active) | 1 primary (active-passive) |
| Replication lag | ~1 second | < 1 second |
| Conflict resolution | Last-write-wins (automatic) | Application-level |
| Streams required | **Yes** | No |

---

## DynamoDB TTL (Time to Live)

Attribute-based automatic item expiration.

### How It Works

1. Add a TTL attribute to items (e.g., `expiresAt`)
2. Store the value as an **epoch timestamp** (Unix time in seconds)
3. Enable TTL on the table specifying the attribute name
4. DynamoDB deletes expired items **within 48 hours** (not guaranteed exact time)

### Key Facts

| Fact | Value |
|---|---|
| TTL attribute type | Number (epoch timestamp in seconds) |
| Deletion timing | **Within 48 hours** of expiration (not immediate) |
| Cost | **Free** — does not consume WCUs |
| Expired item behavior | Visible in reads until actually deleted |
| Streams integration | TTL deletions appear in DynamoDB Streams |

**EXAM TRAP:** TTL deletions are **not immediate** — items can still be returned in queries for up to 48 hours after the TTL timestamp passes. Filter expired items in application logic if exact timing matters.

**EXAM TRAP:** TTL deletions do **NOT** consume WCU — they are free capacity operations.

---

## Transactions

DynamoDB Transactions provide ACID guarantees across multiple items and tables.

| Feature | Value |
|---|---|
| API | `TransactGetItems` / `TransactWriteItems` |
| Atomicity | All-or-nothing — if one operation fails, all are rolled back |
| Max items per transaction | **100 items** |
| Cost | **2x RCU** (reads) and **2x WCU** (writes) vs non-transactional |
| Cross-table | Yes — can span multiple tables in same region |
| Cross-region | No — transactions are single-region only |

**Use case:** Financial transfers (debit account A AND credit account B atomically), order placement (reserve inventory AND create order).

---

## Backups and Export

### Backup Options

| Feature | On-Demand Backup | Point-in-Time Recovery (PITR) |
|---|---|---|
| What it is | Manual full backup | Continuous automatic backups |
| Retention | Until explicitly deleted | Last **35 days** |
| Granularity | Point-in-time of backup | Any second in the last 35 days |
| Cost | Per GB stored | Per GB of table size |
| Restore | Creates a **new table** | Creates a **new table** |

**EXAM TRAP:** PITR must be explicitly enabled — it is not on by default.

### DynamoDB Export to S3

- Export table data to S3 **without consuming any RCU**
- Exports in **DynamoDB JSON** or **Amazon Ion** format
- Works with PITR (export from any point in the last 35 days)
- Use with **Amazon Athena** for SQL analytics over DynamoDB data
- Does NOT affect table availability or performance

---

## DynamoDB vs RDS — Decision Guide

| Requirement | DynamoDB | RDS |
|---|---|---|
| Schema | Schema-free (flexible) | Fixed schema (structured) |
| Joins | No joins | Full SQL joins |
| Transactions | Limited (100 items, single region) | Full ACID (unlimited rows) |
| Scale | Massive (millions of requests/sec) | Moderate (vertical + read replicas) |
| Latency | Milliseconds to microseconds (with DAX) | Milliseconds |
| Query flexibility | Limited (PK/SK + indexes) | Full SQL |
| Cost at scale | Very cost-effective | Expensive at very large scale |
| Use case | Key-value, session, gaming, IoT, time-series | E-commerce, CRM, ERP, banking |

---

## Key Numbers to Memorize

| Item | Value |
|---|---|
| Max item size | **400 KB** |
| 1 RCU (strong consistent) | 1 read/sec for ≤ 4 KB |
| 1 RCU (eventual consistent) | 2 reads/sec for ≤ 4 KB |
| 1 WCU | 1 write/sec for ≤ 1 KB |
| Transactional cost | 2x RCU or WCU |
| Max LSIs per table | 5 |
| Max GSIs per table | 20 |
| LSI data limit per PK | 10 GB |
| LSI creation window | Table creation only |
| DynamoDB Streams retention | 24 hours |
| TTL deletion window | Up to 48 hours |
| Transaction max items | 100 |
| PITR retention | 35 days |
| Global Tables replication lag | ~1 second |
| Capacity mode switch limit | Twice per day |

---

## Common Exam Scenarios

**Scenario: Application needs to query items by email, but PK is userId**
Answer: Create a GSI with email as the partition key. Add it anytime after table creation.

**Scenario: DynamoDB reads are slow; workload is read-heavy with repeated access patterns**
Answer: Add DAX (DynamoDB Accelerator) in front of DynamoDB for microsecond read latency.

**Scenario: Need to automatically delete session data after 24 hours**
Answer: Enable TTL on the table. Store session expiry as epoch timestamp + 86400 seconds. No WCU cost.

**Scenario: Need to run SQL analytics on DynamoDB data without impacting performance**
Answer: Use DynamoDB Export to S3 (no RCU consumed), then query with Amazon Athena.

**Scenario: Multi-region app needing active-active writes in all regions**
Answer: Enable DynamoDB Global Tables (requires Streams). Last-write-wins conflict resolution.

**Scenario: Atomic transfer between two DynamoDB items (debit + credit)**
Answer: Use `TransactWriteItems` for ACID atomicity. Costs 2x WCU.

**Scenario: DynamoDB is throttling; hot partition key suspected**
Answer: Redesign the partition key with higher cardinality. Add random suffix for write sharding.

---

## Exam Traps Summary

| Trap | Correct Answer |
|---|---|
| LSI can be added after table creation | FALSE — LSI must be created at table creation |
| GSI supports strongly consistent reads | FALSE — GSI is eventually consistent only |
| DAX helps write-heavy workloads | FALSE — DAX is a read cache |
| TTL deletes items immediately at expiry time | FALSE — can take up to 48 hours |
| TTL deletions consume WCUs | FALSE — TTL is free |
| Global Tables require Streams | TRUE — Streams must be enabled |
| DynamoDB transactions can span regions | FALSE — transactions are single-region |
| PITR is enabled by default | FALSE — must be explicitly enabled |
| DynamoDB items can be any size | FALSE — hard limit of 400 KB per item |
| DAX works with RDS or other data sources | FALSE — DAX is DynamoDB-specific only |
