---
id: "perf-074"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Manually increase provisioned WCUs before the sale and decrease them afterward using AWS CLI scripts"
  B: "Enable DynamoDB adaptive capacity, which automatically shifts capacity to hot partitions within the provisioned limit"
  C: "Switch to DynamoDB On-Demand capacity mode to handle unpredictable traffic spikes automatically"
  D: "Use DynamoDB Auto Scaling with a target utilization of 70% to respond to traffic increases"
answer: ["C"]
tags: ["dynamodb", "on-demand", "adaptive-capacity", "unpredictable-traffic"]
---

A retail company runs flash sales that generate sudden, massive spikes in DynamoDB write traffic. Traffic can increase by 50x within seconds — far faster than DynamoDB Auto Scaling can respond. The team experiences throttling during the first few minutes of each sale. Which capacity mode BEST handles this pattern?

### Explanation

**C is correct.** DynamoDB On-Demand capacity mode is designed exactly for unpredictable, spiky workloads. With On-Demand, DynamoDB instantly accommodates any traffic level without pre-provisioning, up to previous peak traffic doubled (and the limit adjusts over time). There are no throttling errors due to insufficient provisioned capacity. On-Demand eliminates the need to predict traffic, making it ideal for flash sales with instantaneous traffic spikes.

**A is wrong.** Manual pre-scaling requires knowing exactly when sales start and how much traffic to expect. Even if scripts run on schedule, the scaling may not complete before the spike hits. It also creates operational overhead and risk of over-provisioning (wasted cost) or under-provisioning (throttling).

**B is wrong.** Adaptive capacity is a DynamoDB feature that redistributes capacity among partitions when one partition is hot — but it works only within the table's total provisioned capacity. It does not increase the total capacity of the table. If the table-level WCUs are insufficient to handle 50x traffic, adaptive capacity alone will not prevent throttling.

**D is wrong.** DynamoDB Auto Scaling adjusts provisioned capacity based on CloudWatch metrics, but it has a response time of several minutes. A 50x spike that occurs in seconds will cause significant throttling before Auto Scaling can react and provision additional capacity.
