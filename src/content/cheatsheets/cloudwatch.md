---
title: "CloudWatch & CloudTrail Cheatsheet"
domain: "secure"
order: 12
summary: "Metrics, alarms, logs, CloudTrail events, Config rules — observability quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| CloudWatch metrics retention: 1s resolution | 3 hours |
| CloudWatch metrics retention: 60s resolution | 15 days |
| CloudWatch metrics retention: 5min resolution | 63 days |
| CloudWatch metrics retention: 1hr resolution | 455 days (15 months) |
| CloudWatch detailed monitoring interval | 1 minute |
| CloudWatch basic monitoring interval | 5 minutes (EC2 default) |
| CloudWatch custom metrics minimum resolution | 1 second (high-resolution) |
| CloudWatch Logs retention | 1 day to never (indefinite) |
| CloudWatch Alarm evaluation periods | 1–1440 |
| CloudWatch dashboards | 3 free; $3/dashboard/month after |
| CloudWatch metric math | Up to 10 metrics per expression |
| CloudWatch Logs Insights — query time window | Up to 24 hours per query (configurable) |
| CloudTrail event history retention | 90 days (free) |
| CloudTrail trail log retention | Stored in S3 (indefinite) |
| AWS Config history | S3 + Config console (indefinite) |
| Config rules per account | 150 (default) |

---

## EC2 Default vs Custom Metrics

| Metric | Available by Default | Requires CloudWatch Agent |
|---|---|---|
| CPU Utilization | Yes | No |
| Network In/Out | Yes | No |
| Disk Read/Write Ops (EBS) | Yes | No |
| Disk Read/Write Bytes (EBS) | Yes | No |
| Status Check Failed | Yes | No |
| **Memory Utilization** | **No** | **Yes** |
| **Disk Space Used/Free** | **No** | **Yes** |
| **Swap Utilization** | **No** | **Yes** |
| Custom application metrics | No | Yes (or SDK) |
| GPU metrics | No | Yes |
| Process-level metrics | No | Yes (with ProcStat plugin) |

**Key rule:** CPU, network, and EBS disk I/O ops are built-in. Memory and disk space are NOT — install CloudWatch Agent.

---

## CloudWatch Agent

- Installed on EC2, on-premises servers, or containers.
- Sends OS-level metrics (memory, disk, swap, processes) and custom application logs.
- **Configuration:** `amazon-cloudwatch-agent.json` (or SSM Parameter Store for central config).
- **IAM role required:** `CloudWatchAgentServerPolicy` (or custom policy with `cloudwatch:PutMetricData`, `logs:PutLogEvents`).
- Collects **application logs** and ships to CloudWatch Logs.
- On-premises servers: must configure credentials (access key or IAM role via EC2 metadata is not available on-prem).

---

## CloudWatch Metrics — Resolution

| Resolution | PutMetricData period | Retention |
|---|---|---|
| Standard (60s) | 1-minute granularity | 15 days at 1-min, then aggregated |
| High-resolution (1s) | 1-second granularity (extra cost) | 3 hours at 1-second |
| High-resolution alarm trigger | As low as 10s or 30s | — |

**High-resolution metrics:** Use `--storage-resolution 1` when publishing. Extra cost per metric.

---

## CloudWatch Alarms

| Feature | Detail |
|---|---|
| States | OK, ALARM, INSUFFICIENT_DATA |
| INSUFFICIENT_DATA | Not enough data to evaluate (common on newly created alarms or infrequent metrics) |
| Actions | EC2 (stop/start/terminate/reboot), Auto Scaling, SNS, SSM OpsCenter |
| Composite Alarm | AND/OR of multiple alarms — reduces alarm fatigue |
| Alarm on metric math | Yes — create alarm on calculated expression |
| Alarm period | Minimum 10 seconds (high-resolution); standard minimum 60 seconds |
| Evaluate N of M periods | Alarm triggers if metric is in ALARM state for N of the last M evaluation periods |

**Missing data treatment options:** `notBreaching` (treat as OK), `breaching` (treat as ALARM), `ignore`, `missing` (keep current state).

---

## CloudWatch Logs

| Feature | Detail |
|---|---|
| Log groups | Container for log streams (e.g., `/aws/lambda/myfunction`) |
| Log streams | Sequence of log events from the same source |
| Retention | 1 day to never (default = never expires — set retention to control costs) |
| Metric filters | Extract metric from log pattern; create CloudWatch metric |
| CloudWatch Logs Insights | Interactive log query with SQL-like syntax |
| Log subscriptions | Stream logs to Lambda, Kinesis, Firehose in real time |
| Export to S3 | Batch export (not real-time — use subscription for real-time) |
| Cross-account sharing | Yes via subscription filter to Kinesis in another account |

**VPC Flow Logs** → CloudWatch Logs or S3. Captures ACCEPT/REJECT decisions at ENI level.
**CloudTrail → CloudWatch Logs:** Trail can stream events to CloudWatch Logs for real-time alerting.

---

## CloudTrail Event Types

| Event Type | Default Enabled | Cost | What It Captures |
|---|---|---|---|
| Management Events | Yes (in event history) | Free (event history); trail = S3 cost | API calls that manage resources (create, modify, delete EC2, IAM, etc.) |
| Data Events | No | Extra cost per event | S3 object-level (GetObject, PutObject, DeleteObject), Lambda invocations, DynamoDB item-level |
| Insights Events | No | Extra cost | Unusual API call patterns (anomaly detection on management events) |

**CloudTrail event history:** 90 days, free, management events only, one region.
**CloudTrail Trail:** Sends events to S3 (and optionally CloudWatch Logs). Can be multi-region or organization-wide.
**Integrity validation:** CloudTrail log files can be validated using SHA-256 hash digest files.

---

## CloudWatch vs CloudTrail vs Config

| Service | Question It Answers | Data Source | Use Case |
|---|---|---|---|
| CloudWatch | **What is happening NOW?** (performance, health) | Metrics, logs, events | Monitoring, alerting, dashboards, Auto Scaling triggers |
| CloudTrail | **Who did WHAT and WHEN?** (API activity) | AWS API calls | Security auditing, compliance, troubleshooting API changes |
| AWS Config | **What did my resource LOOK LIKE?** (configuration history) | Resource configuration snapshots | Compliance checking, configuration history, drift detection |

**Example scenario:** "EC2 was terminated at 3pm — who did it?" → CloudTrail.
**Example scenario:** "Show me the configuration of this security group one week ago." → AWS Config.
**Example scenario:** "Alert me when CPU > 80%." → CloudWatch Alarm.

---

## AWS Config Key Concepts

| Concept | Detail |
|---|---|
| Configuration recorder | Records resource configurations as they change |
| Configuration snapshot | Point-in-time record of all resource configs |
| Config rules | Evaluate resource compliance (AWS managed or custom Lambda rules) |
| Remediation | Automatic remediation via SSM Automation documents |
| Aggregator | Aggregate Config data across accounts and regions |
| Conformance pack | Collection of Config rules + remediation actions |
| Delivery channel | S3 (snapshots + history) and optionally SNS (change notifications) |

**Config does NOT prevent changes** — it records and evaluates compliance after the fact.
**Managed rules examples:** `encrypted-volumes`, `s3-bucket-public-read-prohibited`, `mfa-enabled-for-iam-console-access`, `restricted-ssh`.

---

## Common Patterns

**Alarm → Auto Scaling:** CloudWatch metric → Alarm → SNS → ASG policy (or direct alarm → ASG scaling policy).

**CloudTrail → CloudWatch Logs → Metric Filter → Alarm → SNS:** Real-time alerting on specific API calls (e.g., `DeleteBucket`, root login, `AuthorizationFailure`).

**Config + SSM remediation:** Config rule detects non-compliant S3 bucket (public access) → triggers SSM Automation → enables block public access.

**Centralized logging:** CloudWatch Logs subscription filter → Kinesis Firehose → S3 (central log bucket). Cross-account via Kinesis cross-account access.

---

## Exam Traps

- **Memory and disk space are NOT built-in EC2 metrics** — this is the most frequently tested CloudWatch fact.
- **INSUFFICIENT_DATA ≠ ALARM.** New alarms start in INSUFFICIENT_DATA state until enough data is collected.
- **CloudTrail event history is only 90 days** — set up a Trail with S3 delivery for long-term retention.
- **CloudTrail data events are NOT enabled by default** — must opt in (S3 object-level, Lambda invocations). Extra cost.
- **AWS Config records configuration state, not API calls.** CloudTrail captures API calls.
- **S3 export from CloudWatch Logs is NOT real-time.** Use subscription filters for real-time delivery.
- **CloudTrail is not real-time.** Events appear in CloudTrail within ~15 minutes. For real-time, stream to CloudWatch Logs.
- **Composite Alarms reduce alarm fatigue** — use them to correlate multiple metrics before alerting.
- **Log retention is not set by default** — CloudWatch Logs never expire unless you set a retention policy. This incurs ongoing storage costs.
- **CloudWatch detailed monitoring (1-min) must be enabled** on EC2 — basic monitoring is 5-minute intervals by default.
- **Config rules evaluate compliance** but do not block non-compliant actions. Add SCP or IAM policy to prevent, then use Config to detect drift.
- **CloudWatch Logs Insights** uses a custom query syntax (not SQL). Parse fields with `| parse` and filter with `| filter`.
- **CloudTrail organization trails** capture all accounts in the organization — useful for centralized security auditing.
- **VPC Flow Logs capture ACCEPT/REJECT** at the ENI level — useful for diagnosing security group and NACL issues, but not application-level traffic.
