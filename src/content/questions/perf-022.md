---
id: "perf-022"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "Use a composite primary key with OrderDate as the partition key and CustomerID as the sort key."
  B: "Use CustomerID as the partition key and OrderID as the sort key, and add a Global Secondary Index with OrderDate as the partition key."
  C: "Use OrderID as the partition key to ensure maximum cardinality and uniform distribution."
  D: "Use a composite primary key with CustomerID as the partition key and OrderDate as the sort key, enabling queries sorted by date per customer."
answer: ["D"]
tags: ["dynamodb", "partition-key", "sort-key", "design"]
---

A company stores customer orders in Amazon DynamoDB. The most common access pattern is to retrieve all orders for a specific customer sorted by date, from newest to oldest. Occasionally, individual orders are fetched by OrderID. The table must scale to millions of customers. Which primary key design BEST supports the primary access pattern with the LOWEST read cost?

### Explanation

**D is correct.** Using CustomerID as the partition key and OrderDate as the sort key directly models the dominant access pattern: `Query` by CustomerID returns all orders for that customer pre-sorted by date, eliminating the need for post-query client-side sorting. DynamoDB returns items in sort-key order, so descending date retrieval is efficient with `ScanIndexForward=false`. CustomerID has high cardinality, distributing data evenly across partitions.

**A is wrong** because using OrderDate as the partition key creates a hot partition problem — all orders on the same date land on the same partition, causing throttling. CustomerID as the sort key also makes it impossible to query all orders for a customer without a table scan, since the partition key is date.

**B is wrong** because while this design works, it requires using the GSI (with OrderDate as partition key) for the common access pattern. GSI reads consume additional read capacity units (RCUs) and the secondary query is less efficient. The base table should model the primary access pattern.

**C is wrong** because using OrderID alone as the partition key maximises cardinality and distribution but makes queries by customer impossible without a full table scan. Retrieving all orders for a customer would require scanning the entire table, which is extremely expensive at scale.
