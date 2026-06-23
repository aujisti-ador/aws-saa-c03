---
id: "perf-055"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "vCPU limits apply to On-Demand, Reserved, and Spot instances equally in every region"
  B: "vCPU limits apply to On-Demand instances; Reserved Instances and Spot Instances are not subject to the same vCPU limit"
  C: "vCPU limits apply only to Spot Instances; On-Demand and Reserved Instances have separate instance-count limits"
  D: "vCPU limits apply per instance type family within each Availability Zone, not per region"
answer: ["B"]
tags: ["ec2", "limits", "vcpu", "reserved-instances", "spot"]
---

A company's on-demand EC2 usage is approaching the regional vCPU limit for Standard instance types. A solutions architect needs to understand whether purchasing Reserved Instances will help avoid hitting this limit for future on-demand launches. Which statement about EC2 vCPU limits is accurate?

### Explanation

**B is correct.** The AWS EC2 FAQ specifies that vCPU-based on-demand limits apply **per region** for Standard instance types (A, C, D, H, I, M, R, T, Z) at 1,152 vCPUs, and importantly: "**vCPU limits do NOT apply to Reserved Instances or Spot Instances.**" This means purchasing Reserved Instances does not consume or reduce on-demand vCPU quota, and Reserved Instance launches bypass these limits. Spot Instances also have separate capacity limits.

**A is wrong** because the FAQ explicitly states that vCPU limits do not apply to Reserved Instances or Spot Instances. Applying vCPU limits equally to all purchasing options is incorrect.

**C is wrong** because vCPU limits are specifically for **On-Demand** instances, not Spot Instances. Spot Instances have their own separate capacity and availability model managed by AWS based on spare capacity.

**D is wrong** because vCPU limits are per **region**, not per Availability Zone. The limit of 1,152 vCPUs for Standard instances is a regional aggregate, not an AZ-level constraint.
