---
id: "cost-065"
domain: "cost-optimized"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Switch from DynamoDB provisioned capacity to DynamoDB on-demand capacity mode"
  B: "Keep DynamoDB provisioned capacity and use Auto Scaling to match actual traffic"
  C: "Migrate the table to Amazon RDS Aurora for better cost efficiency at steady load"
  D: "Enable DynamoDB Accelerator (DAX) to reduce DynamoDB read costs"
answer: ["B"]
tags: ["dynamodb", "provisioned-capacity", "on-demand", "auto-scaling", "cost"]
---

A company's e-commerce platform uses Amazon DynamoDB with on-demand capacity mode. Traffic analysis over 6 months shows the platform receives a highly consistent and predictable load of approximately 5,000 read capacity units and 1,000 write capacity units per second throughout business hours, with only minor variance. The team notices the DynamoDB bill is higher than expected. What change would MOST reduce DynamoDB costs for this steady, predictable workload?

### Explanation

**B is correct.** DynamoDB on-demand capacity mode charges approximately 1.25× more per read/write request than provisioned capacity mode at equivalent throughput levels. For predictable, steady-state workloads, provisioned capacity with Auto Scaling is significantly cheaper. Auto Scaling adjusts provisioned capacity within defined minimum and maximum bounds, handling the minor variance while maintaining cost efficiency. The steady predictable baseline means most of the provisioned capacity is utilized, maximizing the cost advantage over on-demand.

**A is wrong** because the scenario describes a workload currently running on-demand mode that the team wants to make cheaper. Switching FROM on-demand TO provisioned (with Auto Scaling) is the correct direction. Staying on on-demand for a steady, predictable workload means paying approximately 25% more per operation than necessary.

**C is wrong** because migrating a DynamoDB table to Aurora requires significant schema redesign and application re-architecture. DynamoDB tables are schema-less with a key-value/document model; Aurora uses a relational schema. This is not a simple or quick optimization, and Aurora at equivalent throughput would likely cost more for this scale.

**D is wrong** because DynamoDB Accelerator (DAX) is an in-memory caching layer that reduces DynamoDB read latency to microseconds. It reduces the number of DynamoDB read operations only if the application has repetitive reads for the same data (cache hits). DAX has its own instance cost ($0.269/hr or more) and is typically justified when read latency is the bottleneck, not when overall DynamoDB cost is the concern.
