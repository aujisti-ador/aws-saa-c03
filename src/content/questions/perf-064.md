---
id: "perf-064"
domain: "performant"
service: "DynamoDB"
difficulty: "medium"
type: "single"
options:
  A: "DynamoDB TTL deletes expired items immediately at the expiration timestamp, consuming write capacity units"
  B: "DynamoDB TTL deletes expired items typically within 48 hours of expiration, without consuming write capacity units"
  C: "DynamoDB TTL deletes expired items within 15 minutes of expiration and does not consume write capacity units"
  D: "DynamoDB TTL deletes expired items immediately but requires you to provision additional write capacity for deletions"
answer: ["B"]
tags: ["dynamodb", "ttl", "expiration", "capacity"]
---

A developer is implementing a session management system using Amazon DynamoDB. Sessions should automatically expire after 24 hours. The developer plans to use DynamoDB Time-to-Live (TTL) to remove expired sessions. Which statement accurately describes TTL behavior that the developer should account for in the application design?

### Explanation

**B is correct.** DynamoDB TTL marks items for deletion when the current time exceeds the TTL attribute value, but the actual deletion is not instantaneous. Expired items are typically deleted within 48 hours of the expiration timestamp (though often much sooner). Critically, TTL deletions do not consume write capacity units — they are a background process that does not affect your provisioned or on-demand capacity. Applications must be designed to filter out or ignore expired items in queries because they may still appear in results for up to 48 hours after expiration.

**A is wrong** because TTL does not guarantee immediate deletion at the expiration timestamp, and it does NOT consume write capacity units. Both parts of this answer are incorrect.

**C is wrong** because the 15-minute deletion window is not accurate. AWS states that deletions typically occur "within 48 hours" — there is no 15-minute SLA. Applications that rely on immediate post-expiration deletion will encounter stale data.

**D is wrong** because TTL deletions explicitly do not require or consume additional write capacity units. This is one of the key benefits of TTL — it is a cost-free (from a capacity perspective) background cleanup mechanism. Adding write capacity for TTL deletions is unnecessary.
