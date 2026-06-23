---
id: "cost-055"
domain: "cost-optimized"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "Apply Compute Savings Plans at the management account level; they automatically share across all member accounts"
  B: "Purchase Standard Reserved Instances in each individual member account to maximize per-account discounts"
  C: "Enable Reserved Instance sharing in AWS Organizations and purchase Compute Savings Plans or RIs in the management account so discounts apply across all member accounts"
  D: "Migrate all workloads into a single AWS account to consolidate usage under one purchasing vehicle"
answer: ["C"]
tags: ["consolidated-billing", "savings-plans", "reserved-instances", "organizations", "ri-sharing"]
---

A company uses AWS Organizations with consolidated billing and has 15 member accounts running EC2 workloads. The management account has identified that individually purchasing Reserved Instances in each account results in underutilization — some accounts consistently exceed their RI coverage while others run mostly On-Demand. The team wants to maximize RI and Savings Plans coverage across the entire organization without migrating workloads between accounts. What should the solutions architect recommend?

### Explanation

**C is correct.** AWS Organizations consolidated billing aggregates usage across all member accounts. When RI sharing is enabled (the default), Reserved Instances purchased in one account can apply their discount to matching usage in any other account within the organization. Similarly, Savings Plans purchased in the management account automatically apply to eligible usage across all linked accounts before reverting to On-Demand rates. Centralized purchasing eliminates per-account underutilization by pooling coverage across the entire organization.

**A is wrong** because Compute Savings Plans do automatically share across accounts in an organization with consolidated billing — this part is true. However, the answer is incomplete because it omits the requirement to have RI sharing enabled and doesn't address the existing RI underutilization problem. Option C is the more complete and accurate recommendation.

**B is wrong** because purchasing RIs in each individual member account perpetuates the underutilization problem described. An account with excess RI coverage wastes the discount, and an account with insufficient coverage pays full On-Demand rates. Individual account purchasing does not allow cross-account discount sharing.

**D is wrong** because consolidating all workloads into a single account is an extreme operational and security anti-pattern. It breaks least-privilege account isolation, complicates billing attribution, and creates a massive blast radius for security events. The consolidated billing feature in AWS Organizations was specifically designed to avoid the need for account consolidation while still sharing discounts.
