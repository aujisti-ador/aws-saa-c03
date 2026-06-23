---
id: "perf-065"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "10 RCUs for strongly consistent; 5 RCUs for eventually consistent"
  B: "5 RCUs for strongly consistent; 2.5 RCUs for eventually consistent"
  C: "20 RCUs for strongly consistent; 10 RCUs for eventually consistent"
  D: "10 RCUs for strongly consistent; 10 RCUs for eventually consistent"
answer: ["C"]
tags: ["dynamodb", "rcu", "capacity-planning", "consistency"]
---

A solutions architect is provisioning an Amazon DynamoDB table for a financial ledger application. The application performs 10 reads per second, and each item retrieved is exactly 8 KB in size. The architect must calculate the required Read Capacity Units (RCUs) for both strongly consistent and eventually consistent read modes. What are the correct RCU requirements?

### Explanation

**C is correct.** The DynamoDB RCU formula is:
- **Strongly consistent read**: 1 RCU per read of up to 4 KB. For an 8 KB item: ceiling(8/4) = 2 RCUs per read. For 10 reads/second: 10 × 2 = **20 RCUs**.
- **Eventually consistent read**: 0.5 RCU per read of up to 4 KB (costs half). For an 8 KB item: 2 × 0.5 = 1 RCU per read. For 10 reads/second: 10 × 1 = **10 RCUs**.

**A is wrong** because it applies the formula for 4 KB items (not 8 KB). A 4 KB item costs 1 RCU strongly consistent and 0.5 RCU eventually consistent — giving 10 and 5 respectively. But the items here are 8 KB, requiring double the capacity.

**B is wrong** because these figures would apply to 4 KB items at 5 reads/second, or 2 KB items at 10 reads/second. Neither matches the scenario. The calculation underestimates capacity by 4x for strongly consistent reads.

**D is wrong** because it correctly calculates strongly consistent (20 RCUs) but then incorrectly shows the same value for eventually consistent. Eventually consistent reads cost exactly half of strongly consistent reads — so 10 RCUs, not 20 RCUs. Answer D incorrectly doubles the eventually consistent cost.
