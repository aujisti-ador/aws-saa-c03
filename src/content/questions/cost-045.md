---
id: "cost-045"
domain: "cost-optimized"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "Use DynamoDB provisioned capacity mode with Auto Scaling to handle variable traffic; avoid on-demand mode due to higher cost per request"
  B: "Use DynamoDB on-demand capacity mode for new applications with unknown or unpredictable traffic patterns to avoid over-provisioning"
  C: "Use DynamoDB on-demand mode for all workloads because it is always cheaper than provisioned capacity"
  D: "Use DynamoDB provisioned capacity mode for all workloads because on-demand mode does not support Auto Scaling"
answer: ["B"]
tags: ["dynamodb", "on-demand", "provisioned", "capacity-mode", "cost-optimization"]
---

A startup is launching a new social media application. Traffic is completely unknown — they expect anywhere from 100 to 100,000 requests per minute depending on viral growth. The team wants to avoid paying for unused capacity while ensuring the database scales to meet demand. Which DynamoDB capacity mode should the solutions architect recommend for the initial launch?

### Explanation

**B is correct.** DynamoDB on-demand capacity mode is purpose-built for unpredictable workloads. With on-demand mode, you pay per request rather than for pre-provisioned capacity, and DynamoDB scales automatically with no capacity planning required. For a new application with completely unknown traffic patterns, on-demand mode prevents the over-provisioning that occurs when guessing at provisioned capacity. As traffic patterns become predictable over time, the team can switch to provisioned mode with Auto Scaling for lower per-request costs at steady-state volumes.

**A is wrong** not because Auto Scaling is bad — it is a good recommendation for predictable workloads — but because this answer incorrectly claims on-demand mode is always more expensive. For new/unpredictable workloads, on-demand is often cheaper than over-provisioned capacity. Auto Scaling also has a warm-up delay that can leave the application under-provisioned during sudden spikes.

**C is wrong** because on-demand is NOT always cheaper than provisioned capacity. For predictable, steady-state workloads, provisioned capacity with Auto Scaling is significantly cheaper per request than on-demand pricing. The cost advantage of on-demand applies specifically to unpredictable or spiky workloads where idle provisioned capacity would be wasted.

**D is wrong** because DynamoDB on-demand mode does support Auto Scaling — it scales automatically with demand. More importantly, the claim that provisioned mode should be used for all workloads is incorrect. On-demand mode is specifically recommended for new applications and workloads with unpredictable traffic.
