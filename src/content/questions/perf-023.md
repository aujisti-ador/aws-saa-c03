---
id: "perf-023"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "Switch the table from provisioned to on-demand capacity mode to automatically scale reads."
  B: "Add an Amazon DynamoDB Accelerator (DAX) cluster in front of the DynamoDB table."
  C: "Enable DynamoDB adaptive capacity to redistribute throughput to hot partitions."
  D: "Increase the provisioned read capacity units (RCUs) on the table to absorb the spike."
answer: ["B"]
tags: ["dynamodb", "dax", "read-heavy", "caching"]
---

A SaaS application has a DynamoDB table that stores product configuration records read thousands of times per second by application servers. The data changes only when a configuration update is pushed (roughly twice a day). The team reports high read latency during peak hours and elevated RCU costs. Which solution provides the LOWEST read latency and GREATEST reduction in RCU consumption?

### Explanation

**B is correct.** Amazon DynamoDB Accelerator (DAX) is an in-memory write-through cache purpose-built for DynamoDB. It delivers microsecond response times (vs. single-digit millisecond for DynamoDB), absorbs repeated reads for the same item without consuming RCUs from the base table, and is fully compatible with the existing DynamoDB API — only the client endpoint changes. For read-heavy workloads where data changes infrequently, DAX provides the largest combined latency and cost improvement.

**A is wrong** because switching to on-demand mode automatically scales capacity to match demand, but every read still hits DynamoDB and consumes RCUs. On-demand mode eliminates throttling but does not reduce latency below DynamoDB's native single-digit millisecond, and costs can be higher than provisioned at predictable loads.

**C is wrong** because adaptive capacity is a DynamoDB feature that redistributes throughput within a table's provisioned capacity to accommodate uneven partition-key distributions. It helps prevent throttling on hot partitions but does not reduce latency or eliminate RCU consumption. It is not a caching solution.

**D is wrong** because increasing RCUs reduces throttling risk but does not improve latency for reads that already succeed, and it increases cost. The bottleneck here is latency and RCU cost, not throughput limits — provisioning more RCUs addresses neither root cause.
