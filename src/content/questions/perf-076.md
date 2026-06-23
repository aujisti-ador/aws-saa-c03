---
id: "perf-076"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Configure DynamoDB Auto Scaling with a minimum capacity of 1 WCU to reduce costs during idle periods"
  B: "Switch to DynamoDB On-Demand capacity mode to pay only for actual reads and writes performed"
  C: "Enable DynamoDB Accelerator (DAX) to reduce the number of WCUs consumed by caching writes"
  D: "Use DynamoDB provisioned mode with reserved capacity to reduce the per-unit pricing"
answer: ["B"]
tags: ["dynamodb", "on-demand", "provisioned", "unpredictable-traffic", "cost"]
---

A startup has a new mobile application with highly unpredictable traffic. Some days the app receives thousands of requests; other days it receives almost none. The team cannot accurately forecast traffic patterns and wants to avoid over-provisioning while ensuring the database never throttles legitimate requests. Which DynamoDB configuration is MOST appropriate?

### Explanation

**B is correct.** DynamoDB On-Demand capacity mode charges per request (per million read/write request units) rather than for provisioned capacity. There is no minimum capacity to maintain, so cost is zero when there is no traffic. The table scales automatically to handle any traffic level without configuration. On-Demand is the correct choice for unpredictable or highly variable workloads where the cost of over-provisioning exceeds the per-request premium of On-Demand pricing.

**A is wrong.** DynamoDB Auto Scaling with a minimum of 1 WCU would still throttle requests if traffic spikes faster than Auto Scaling can respond (it reacts within a few minutes). More importantly, setting a minimum of 1 WCU means the table can handle only 1 write per second at minimum provisioned capacity — spikes would cause throttling during the scale-out period.

**C is wrong.** DAX is a read cache; it does not cache or reduce the number of write capacity units consumed. Writes always flow through to DynamoDB and consume WCUs. DAX reduces read costs only.

**D is wrong.** Reserved capacity for DynamoDB requires a 1-year or 3-year commitment to a fixed hourly rate. For an unpredictable startup workload, committing to reserved capacity risks paying for capacity that goes unused during quiet periods — precisely the problem the team wants to avoid.
