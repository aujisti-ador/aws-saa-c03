---
id: "cost-031"
domain: "cost-optimized"
service: "EBS"
difficulty: "medium"
type: "multi"
options:
  A: "Use Amazon Data Lifecycle Manager (DLM) to automate snapshot creation and delete snapshots older than the retention period."
  B: "Enable EBS Fast Snapshot Restore on all snapshots to reduce restore time costs."
  C: "Use AWS Config to detect and report EBS volumes that have been unattached for more than 30 days, then delete them after review."
  D: "Convert all EBS snapshots to AMIs for faster restoration."
  E: "Enable EBS volume-level encryption on all new snapshots."
answer: ["A", "C"]
tags: ["ebs", "snapshots", "dlm", "unused-volumes", "cost"]
---

A company has accumulated years of EBS snapshots and unattached EBS volumes. A cost audit shows that snapshot storage and unused volume charges represent a significant and growing portion of the monthly AWS bill. The team wants to implement automated controls to eliminate this waste. Select TWO actions that together MOST effectively reduce these costs.

### Explanation

**A is correct.** Amazon Data Lifecycle Manager (DLM) automates EBS snapshot creation, retention, and deletion based on policies you define. By setting a retention period, DLM automatically deletes snapshots older than needed, preventing the indefinite accumulation of snapshot storage costs. This is the AWS-native, fully managed solution for snapshot lifecycle management.

**C is correct.** Unattached EBS volumes continue to incur storage charges even though no EC2 instance is using them. AWS Config has a managed rule (`ec2-volume-inuse-check`) that continuously detects volumes not attached to any instance. Flagging volumes unattached for more than 30 days for human review before deletion provides a safety check before removing potentially important data, while still systematically eliminating waste.

**B is wrong** — EBS Fast Snapshot Restore pre-warms snapshot data in an AZ so volumes restored from that snapshot perform at full speed immediately. It costs extra ($0.75 per DSU per hour) and is designed to improve restore performance, not to reduce costs. Enabling it broadly would increase, not decrease, snapshot costs.

**D is wrong** — Converting snapshots to AMIs does not reduce storage costs; AMIs still reference and store EBS snapshot data. This adds overhead without reducing the underlying storage charges.

**E is wrong** — Encryption is a security feature. Encrypted snapshots cost the same as unencrypted snapshots. Enabling encryption does not reduce snapshot storage costs.
