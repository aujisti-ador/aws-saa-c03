---
id: "perf-067"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "3 RCUs"
  B: "2 RCUs"
  C: "5 RCUs"
  D: "10 RCUs"
answer: ["A"]
tags: ["dynamodb", "rcu", "capacity", "strongly-consistent"]
---

A DynamoDB table stores product catalog items. An application performs a strongly consistent read on a single item that is 10 KB in size. How many Read Capacity Units (RCUs) does this single read operation consume?

### Explanation

**A is correct.** A strongly consistent read consumes 1 RCU per 4 KB of data (rounded up). For a 10 KB item: ceil(10 / 4) = ceil(2.5) = 3 RCUs. Each RCU covers up to 4 KB for strongly consistent reads, so a 10 KB item requires 3 RCUs. Note: an eventually consistent read of the same 10 KB item would cost ceil(10/4) / 2 = 1.5, rounded up to 2 RCUs.

**B (2 RCUs)** is wrong. 2 RCUs is the cost of an eventually consistent read of a 10 KB item (half of strongly consistent cost, rounded up). Strongly consistent reads always cost double the eventually consistent equivalent.

**C (5 RCUs)** is wrong. 5 RCUs would cover a strongly consistent read of up to 20 KB. This would be correct for an item between 17–20 KB, not a 10 KB item.

**D (10 RCUs)** is wrong. 10 RCUs would cover a strongly consistent read of up to 40 KB — four times more than the 10 KB item in this scenario. This is a significant over-count.
