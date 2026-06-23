---
id: "perf-070"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "ElastiCache for Redis in front of DynamoDB"
  B: "DynamoDB Accelerator (DAX)"
  C: "DynamoDB with strongly consistent reads enabled"
  D: "Amazon RDS with a read replica"
answer: ["B"]
tags: ["dynamodb", "dax", "caching", "read-heavy"]
---

A mobile gaming application uses DynamoDB to store player leaderboard data. Read traffic is extremely high — averaging 500,000 eventually consistent reads per minute — causing significant RCU consumption and cost. The team wants to add an in-memory caching layer that is fully compatible with the existing DynamoDB API calls. Which solution requires the LEAST application code change?

### Explanation

**B is correct.** DynamoDB Accelerator (DAX) is a fully managed, DynamoDB-compatible in-memory cache. DAX uses the same DynamoDB API endpoints, so the application only needs to change the client endpoint from DynamoDB to DAX — no query rewrites required. DAX reduces read latency from milliseconds to microseconds and dramatically reduces RCU consumption for repeated reads.

**A is wrong.** ElastiCache for Redis is a general-purpose cache that works well in many caching patterns, but it requires the application to implement cache-aside logic manually (check cache → miss → query DynamoDB → populate cache). This involves significantly more code changes and logic compared to a DAX drop-in replacement.

**C is wrong.** Switching to strongly consistent reads would actually increase RCU consumption (strongly consistent reads cost 2x eventually consistent reads) and increase latency. This is the opposite of what the team needs.

**D is wrong.** RDS is a relational database service and is not compatible with DynamoDB API calls. Migrating to RDS would require a complete application and data model redesign.
