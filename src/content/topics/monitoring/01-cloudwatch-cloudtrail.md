---
title: "CloudWatch, CloudTrail & X-Ray"
order: 0
topicTitle: "CloudWatch, CloudTrail & Observability"
topicDomain: "secure"
topicService: "CloudWatch"
topicOrder: 15
topicSummary: "Monitoring, logging, alerting, API auditing, and distributed tracing across your AWS infrastructure."
topicTags: ["cloudwatch", "cloudtrail", "xray", "monitoring", "alarms", "logs", "metrics"]
---

## CloudWatch, CloudTrail & X-Ray — Comprehensive Study Notes

Observability on AWS covers three pillars: **metrics and alerting** (CloudWatch), **API auditing** (CloudTrail), and **distributed tracing** (X-Ray). These services complement each other — the exam frequently tests when to use each one.

**Quick decisioning rule:**
- "Who made this API call / who deleted this resource?" → **CloudTrail**
- "Is this resource healthy / what is the CPU?" → **CloudWatch Metrics**
- "Why is this microservice slow?" → **X-Ray**
- "Is this resource configured correctly / was it changed?" → **AWS Config**

---

## CloudWatch Metrics — Deep Dive

### EC2 Default Metrics (No Agent Required)

| Metric | Namespace | Notes |
|---|---|---|
| CPUUtilization | AWS/EC2 | % of allocated compute |
| NetworkIn | AWS/EC2 | Bytes received on all network interfaces |
| NetworkOut | AWS/EC2 | Bytes sent on all network interfaces |
| NetworkPacketsIn | AWS/EC2 | Packets received |
| NetworkPacketsOut | AWS/EC2 | Packets sent |
| DiskReadOps | AWS/EC2 | Instance store read operations (NOT EBS) |
| DiskWriteOps | AWS/EC2 | Instance store write operations |
| DiskReadBytes | AWS/EC2 | Bytes read from instance store |
| StatusCheckFailed | AWS/EC2 | System or instance status check failed |
| StatusCheckFailed_System | AWS/EC2 | Underlying hardware/network failure |
| StatusCheckFailed_Instance | AWS/EC2 | OS-level failure (kernel panic, etc.) |

**NOT available by default:** Memory utilization, disk space usage, open file descriptors, swap usage. These require the **CloudWatch Agent**.

### EBS Metrics (Separate Namespace)

| Metric | Namespace | Notes |
|---|---|---|
| VolumeReadOps | AWS/EBS | IOPS consumed reading |
| VolumeWriteOps | AWS/EBS | IOPS consumed writing |
| VolumeQueueLength | AWS/EBS | Queue depth — high = IOPS throttling |
| BurstBalance | AWS/EBS | For gp2 volumes — % of burst credits remaining |

### Custom Metrics

| Feature | Standard Resolution | High Resolution |
|---|---|---|
| Granularity | 1 minute | 1 second |
| API | PutMetricData | PutMetricData with StorageResolution=1 |
| Cost | Standard | Higher |
| Use case | General application metrics | Fine-grained performance monitoring |
| Retention | 15 months | 15 months (aggregated over time) |

**PutMetricData API:** Applications push metrics to CloudWatch. Must specify namespace, metric name, dimensions, value, timestamp, and unit. Requires EC2 instance role or IAM credentials.

### Metric Data Retention

| Granularity | Retention |
|---|---|
| 1-second (high resolution) | 3 hours |
| 1-minute | 15 days |
| 5-minute | 63 days |
| 1-hour | 455 days (15 months) |

Data is automatically aggregated to coarser granularities as it ages.

### Metric Namespaces and Dimensions

- **Namespace:** Container for metrics from a service (e.g., `AWS/EC2`, `AWS/RDS`, `MyApp/Production`).
- **Dimensions:** Name-value pairs that filter metrics (e.g., `InstanceId=i-1234`, `AutoScalingGroupName=my-asg`). Up to 30 dimensions per metric.
- **Statistics:** Average, Sum, Min, Max, SampleCount, p50, p90, p99, p99.9 (percentile statistics).

---

## CloudWatch Agent

The CloudWatch unified agent runs on EC2 instances and on-premises servers to collect OS-level metrics and logs that AWS cannot collect directly.

### What the Agent Collects

| Category | Metrics Collected |
|---|---|
| Memory | mem_used_percent, mem_available, mem_total, swap_used |
| Disk | disk_used_percent, disk_free, disk_total (per mount point) |
| Disk I/O | diskio_reads, diskio_writes, diskio_read_bytes, diskio_write_bytes |
| CPU (detailed) | cpu_usage_idle, cpu_usage_iowait, cpu_usage_user, cpu_usage_system |
| Network (detailed) | net_bytes_recv, net_bytes_sent, net_packets_recv |
| File handles | processes_total, processes_running |
| Log files | Any log file on the filesystem |

### Agent Setup Requirements

| Requirement | Details |
|---|---|
| IAM role | EC2 instance must have `CloudWatchAgentServerPolicy` attached |
| Installation | Manually or via SSM Run Command / State Manager |
| Configuration | JSON config file (can store in SSM Parameter Store for central management) |
| On-prem | Supports Linux and Windows on-prem servers with IAM user credentials |

### Agent Configuration via SSM Parameter Store

Store agent config as `AmazonCloudWatch-*` parameter in SSM Parameter Store. EC2 instances pull config on startup. Centralized config management without touching each instance.

---

## CloudWatch Logs

### Hierarchy

```
Log Group (e.g., /aws/ec2/myapp)
  └── Log Stream (e.g., i-1234abcd/application.log)
        └── Log events (timestamped text entries)
```

### Log Group Settings

| Setting | Options | Notes |
|---|---|---|
| Retention | 1 day to 10 years, or Never expire | Default: never expire (costs money — always set retention) |
| Encryption | KMS key (optional) | Encrypted at rest by default with AWS managed key |
| Log class | Standard or Infrequent Access | Infrequent = 50% storage savings, reduced query capability |

### CloudWatch Logs Insights

- **Interactive query language** for analyzing log data.
- Supports queries across multiple log groups.
- Query syntax: `fields`, `filter`, `stats`, `sort`, `limit`.
- Results returned in seconds; pay per GB scanned.
- Can save queries and add results to dashboards.

**Example query:**
```
fields @timestamp, @message
| filter @message like /ERROR/
| stats count(*) as errorCount by bin(1h)
| sort @timestamp desc
```

### Metric Filters

- Extract metric values from log entries using a filter pattern.
- Example: count occurrences of "ERROR" in logs → create CloudWatch metric → create alarm.
- Metric filters only process **new log events** after the filter is created (no retroactive processing).
- Max 100 metric filters per log group.

### Subscription Filters

Real-time streaming of log events to downstream services:

| Destination | Use Case |
|---|---|
| Kinesis Data Streams | Custom processing, multiple consumers |
| Kinesis Data Firehose | Delivery to S3, Redshift, OpenSearch |
| Lambda function | Real-time processing, alerting, transformation |
| Amazon OpenSearch | Log analytics, dashboards |

**Cross-account log streaming:** Use subscription filter with Kinesis as destination; share cross-account via resource policy.

---

## CloudWatch Alarms

### Alarm States

| State | Meaning |
|---|---|
| OK | Metric is within threshold |
| ALARM | Metric breached threshold |
| INSUFFICIENT_DATA | Not enough data to evaluate (startup, metric not published) |

### Alarm Configuration

| Setting | Details |
|---|---|
| Metric | The metric to watch |
| Statistic | Average, Sum, Max, p99, etc. |
| Period | 10s, 30s, 60s, or multiples of 60s |
| Evaluation periods | Number of periods to consider |
| Datapoints to alarm | Out of evaluation periods (e.g., 3 out of 5) |
| Threshold | Comparison operator + value |
| Missing data treatment | notBreaching, breaching, ignore, missing |

### Alarm Actions

| Action Category | Options |
|---|---|
| Notification | SNS topic → email, SQS, Lambda, HTTP endpoint |
| EC2 action | Stop, Terminate, Reboot, Recover instance |
| Auto Scaling | Scale out, Scale in |
| Systems Manager | OpsCenter item creation |

**EC2 Recovery action:** Triggered by StatusCheckFailed_System. Migrates instance to healthy host, preserves instance ID, private IP, EIP, metadata. Works only with instance store-backed or EBS-backed with instance in same AZ.

### Composite Alarms

- Combine multiple alarms using **AND/OR Boolean logic**.
- Reduces alarm noise — only fire if multiple conditions are true simultaneously.
- Example: "ALARM if CPU > 80% AND NetworkIn drops to 0 AND DiskReadOps spikes" = correlated failure.
- Can suppress alarms during maintenance windows.

---

## CloudWatch Events / Amazon EventBridge

CloudWatch Events is now **Amazon EventBridge** — same underlying service, EventBridge is the preferred name.

### Rule Types

| Rule Type | Description | Example |
|---|---|---|
| Schedule | Cron or rate expression | `rate(5 minutes)`, `cron(0 12 * * ? *)` |
| Event pattern | Match AWS service events | EC2 state change, S3 object created, IAM API call |

### Common Event Sources

- EC2 state changes (running → stopped → terminated)
- S3 events (object created, deleted)
- CloudTrail API calls (any API = any event source)
- RDS events (failover, snapshot)
- CodePipeline/CodeBuild state changes
- Scheduled cron jobs (replace cron on EC2)

### EventBridge vs CloudWatch Events

| Feature | EventBridge | CloudWatch Events |
|---|---|---|
| Third-party SaaS sources | Yes (Zendesk, Datadog, etc.) | No |
| Custom event buses | Yes | No |
| Schema registry | Yes | No |
| Replay | Yes | No |
| Recommended | Yes — preferred going forward | Legacy |

---

## CloudWatch Insights Products

### Container Insights

| Feature | Details |
|---|---|
| Scope | ECS, EKS, Kubernetes on EC2 |
| Metrics | CPU, memory, network, disk per container/task/service/cluster |
| Setup | CloudWatch agent as sidecar container or DaemonSet |
| Dashboards | Automatic pre-built dashboards |

### Application Insights

| Feature | Details |
|---|---|
| Scope | .NET, IIS, SQL Server, Java applications |
| Behavior | Automatically configures monitoring (metrics, logs, traces) |
| Intelligence | Anomaly detection, cross-correlation, problem detection |
| Output | OpsCenter OpsItems for detected problems |

### Contributor Insights

- Analyze CloudWatch Logs to find **top N contributors** to a problem.
- Example: top 10 IPs making the most requests, top 10 error-causing URLs.
- Real-time analysis on streaming log data.

---

## AWS CloudTrail — API Auditing

CloudTrail records **every API call** made in your AWS account — whether via Console, CLI, SDK, or other AWS services acting on your behalf.

### Event Types

| Event Type | Default Logged | Cost | Examples |
|---|---|---|---|
| Management events | YES — always | Included | CreateVpc, RunInstances, DeleteBucket, PutBucketPolicy, CreateUser |
| Data events | NO — must enable | Extra charge | S3 GetObject/PutObject, Lambda Invoke, DynamoDB GetItem/PutItem |
| Insights events | NO — must enable | Extra charge | Unusual write API volume, unusual error rates |
| Network activity events | NO — must enable | Extra charge | VPC endpoint traffic |

### CloudTrail Event History

- 90 days of management events available in the console **for free**.
- No setup required — always active.
- Cannot customize retention; to keep longer, create a Trail.

### CloudTrail Trails

| Setting | Details |
|---|---|
| Scope | All regions (recommended) or single region |
| Destination | S3 bucket (required) + optionally CloudWatch Logs |
| Multi-region trail | Single trail covers all regions; files organized by region in S3 |
| Organization trail | One trail covers all accounts in AWS Organizations |
| Encryption | SSE-KMS with customer managed key (optional but recommended) |
| Log file validation | SHA-256 digest files — tamper detection |
| CloudWatch Logs delivery | Real-time streaming of events to CloudWatch Logs for alarming |

**Log file validation:** CloudTrail generates a digest file every hour with SHA-256 hashes of all log files. Validates that logs have not been deleted or modified. Use `aws cloudtrail validate-logs` CLI command.

### CloudTrail Insights

| Feature | Details |
|---|---|
| Purpose | Detect unusual API activity patterns using ML |
| Examples | Sudden spike in resource provisioning, burst of IAM deletes, unusual error rates |
| Delivery | Delivers Insights events to S3 trail destination |
| Cost | Extra charge beyond base CloudTrail |

### CloudTrail Lake

| Feature | Details |
|---|---|
| Purpose | Managed data lake for CloudTrail events — long-term storage + SQL queries |
| Query | SQL-based querying (no Athena setup needed) |
| Retention | Up to 7 years |
| Advantage | Faster queries than S3 + Athena setup; integrated management |
| Use case | Long-term audit, compliance reporting, complex event correlation |

---

## AWS Config

AWS Config is **not CloudTrail** — Config tracks resource configuration state and evaluates compliance. CloudTrail tracks API calls.

### Core Concepts

| Concept | Details |
|---|---|
| Configuration recorder | Records resource configurations and changes |
| Configuration history | Timeline of all changes to a resource |
| Configuration snapshot | Point-in-time state of all resources |
| Config rules | Evaluate whether configurations comply with desired state |
| Remediation | Automatic remediation via SSM Automation documents |
| Aggregator | Multi-account, multi-region compliance view |

### Config Rules

| Type | Description | Examples |
|---|---|---|
| AWS managed rules | Pre-built rules by AWS | `restricted-ssh`, `s3-bucket-public-read-prohibited`, `encrypted-volumes` |
| Custom rules | Lambda functions you write | Business-specific compliance checks |
| Service-linked rules | Created by other services | GuardDuty, Security Hub |

### Config Important Limits and Behaviors

- Config does **NOT prevent** changes — it only detects and reports.
- Evaluation can be triggered by configuration changes or on a schedule.
- Remediation can auto-fix non-compliant resources (via SSM Automation) but adds latency.
- Aggregator collects data from multiple accounts/regions into one account for centralized compliance view.
- Config requires a **configuration recorder** per region per account.

---

## AWS X-Ray — Distributed Tracing

### Core Concepts

| Concept | Details |
|---|---|
| Trace | End-to-end journey of a request through all services |
| Segment | Work done by a single service/resource |
| Subsegment | More granular breakdown within a segment (external call, SQL query) |
| Annotations | Indexed key-value pairs — searchable in X-Ray console and filter expressions |
| Metadata | Non-indexed key-value pairs — not searchable, not filterable |
| Service map | Visual graph of all services and their connections with latency/error data |
| Sampling | Reduce data volume and cost — sample a percentage of requests |
| Groups | Filter expressions to create subsets of traces for analysis |

### X-Ray Integration

| Service | Integration Method |
|---|---|
| EC2 | Install X-Ray Daemon + instrument code with X-Ray SDK |
| ECS | X-Ray Daemon as sidecar container (or on host port 2000/UDP) |
| Lambda | X-Ray active tracing enabled (no daemon needed; built-in support) |
| API Gateway | Enable X-Ray tracing in stage settings |
| Elastic Beanstalk | Enable X-Ray in configuration settings |
| EKS | X-Ray Daemon as DaemonSet or sidecar |

### X-Ray Daemon

- Collects raw segment data from SDKs via **UDP port 2000**.
- Batches and forwards to X-Ray service using **TCP port 443**.
- EC2 instances need daemon running + IAM role with `AWSXRayDaemonWriteAccess`.
- ECS: run as sidecar container in same task definition; share port via environment variable.

### Sampling Rules

| Setting | Default | Notes |
|---|---|---|
| Fixed rate | 5% | Sample 5% of additional requests after reservoir |
| Reservoir | 1 request/second | Always sample this rate regardless of traffic |
| Custom rules | Configurable | Different rates per URL, host, method |

Increasing sampling increases cost and data volume but gives more complete picture. For high-volume production, use lower sampling (1-5%).

### X-Ray vs AWS Distro for OpenTelemetry (ADOT)

- **ADOT** is the AWS-supported distribution of OpenTelemetry.
- Vendor-neutral instrumentation — can send traces to X-Ray, Prometheus, Jaeger.
- Preferred for new applications and multi-cloud.
- X-Ray SDK is AWS-specific.

---

## VPC Flow Logs

VPC Flow Logs capture **IP traffic metadata** (not packet contents) at the VPC, subnet, or ENI level.

### Flow Log Configuration

| Level | Granularity |
|---|---|
| VPC | All traffic in the VPC |
| Subnet | All traffic to/from all ENIs in subnet |
| ENI | Traffic to/from a specific network interface |

### Flow Log Destinations

| Destination | Use Case |
|---|---|
| CloudWatch Logs | Real-time analysis, metric filters, alerting |
| S3 | Long-term storage, Athena queries, cost-effective |
| Kinesis Data Firehose | Near-real-time delivery to S3/OpenSearch/Splunk |

### Flow Log Fields

| Field | Meaning |
|---|---|
| srcaddr | Source IP |
| dstaddr | Destination IP |
| srcport | Source port |
| dstport | Destination port |
| protocol | IANA protocol number (6=TCP, 17=UDP) |
| packets | Number of packets |
| bytes | Number of bytes |
| action | ACCEPT or REJECT |
| log-status | OK, NODATA, SKIPDATA |

**Important:** Flow logs capture metadata only — **NOT packet contents**. For packet inspection, use Traffic Mirroring.

### Flow Log Use Cases

- Diagnose why traffic is being rejected (SG/NACL troubleshooting)
- Monitor traffic reaching a resource
- Security analysis — detect port scanning, unusual connection patterns
- Network bandwidth analysis

---

## Service Comparison Summary

| Question | Service | Why |
|---|---|---|
| Who deleted the S3 bucket? | CloudTrail | API audit — who called DeleteBucket |
| What was the bucket policy before? | AWS Config | Configuration history timeline |
| Why is my Lambda slow? | X-Ray | Distributed trace shows subsegment latency |
| Memory usage on EC2? | CloudWatch (with Agent) | Default metrics don't include memory |
| Alert when CPU > 80%? | CloudWatch Alarm | Metric threshold with SNS action |
| Stream logs to OpenSearch real-time? | CloudWatch Logs subscription filter | Real-time streaming to OpenSearch |
| Detect unusual API patterns? | CloudTrail Insights | ML-based anomaly detection on API calls |
| S3 object-level access audit? | CloudTrail data events | Must enable separately — extra cost |
| Per-request latency breakdown? | X-Ray | Segment + subsegment detail |

---

## Exam Traps — Critical Distinctions

| Trap | Correct Answer |
|---|---|
| EC2 memory metrics in CloudWatch by default | FALSE — requires CloudWatch Agent with custom metrics |
| CloudTrail data events logged by default | FALSE — only management events by default; data events cost extra |
| Config prevents non-compliant changes | FALSE — Config DETECTS, does not PREVENT. Use SCP or IAM to prevent. |
| CloudTrail is regional | Technically regional, but one multi-region trail covers all regions — use that |
| X-Ray needs daemon on Lambda | FALSE — Lambda has built-in X-Ray support; just enable active tracing |
| CloudWatch Logs real-time delivery to S3 | FALSE — use subscription filter to Firehose → S3 (near-real-time, not truly real-time) |
| CloudWatch metric filter retroactive | FALSE — metric filters only process new events after creation |
| Flow logs capture packet contents | FALSE — metadata only (src/dst IP, port, protocol, action, bytes) |
| CloudTrail 90-day history needs a trail | FALSE — 90-day history is FREE in console without a trail |
| Composite alarm creates noise | FALSE — composite alarms REDUCE noise by requiring multiple conditions |
| EventBridge = CloudWatch Events | TRUE — same service, EventBridge is the new preferred name |
| Config aggregator bills once | FALSE — Config charges per rule evaluation per account per region |
