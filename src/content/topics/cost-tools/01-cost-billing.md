---
title: "Cost Management & Billing"
order: 0
topicTitle: "Cost Management & Billing"
topicDomain: "cost-optimized"
topicService: "Cost Explorer"
topicOrder: 16
topicSummary: "Cost Explorer, Budgets, Compute Optimizer, Reserved Instances, Savings Plans, and architecture patterns to minimize AWS costs."
topicTags: ["cost-explorer", "budgets", "savings-plans", "reserved-instances", "spot", "compute-optimizer"]
---

## Cost Management & Billing — Comprehensive Study Notes

AWS provides a full suite of tools to monitor, analyze, forecast, and reduce cloud spending. The SAA-C03 exam tests your ability to choose the right pricing model for a given workload and identify architectural patterns that minimize cost.

---

## EC2 Pricing Models — Master Comparison Table

| Model | Commitment | Discount vs On-Demand | Interruption | Best For |
|---|---|---|---|---|
| On-Demand | None | 0% (baseline) | Never | Unpredictable, short-term workloads; dev/test |
| Reserved Instances — Standard | 1 or 3 year | Up to 72% (3yr all-upfront) | Never | Steady-state production workloads |
| Reserved Instances — Convertible | 1 or 3 year | Up to 66% (3yr all-upfront) | Never | Steady-state but may need to change instance type |
| Savings Plans — Compute | 1 or 3 year ($/hr) | Up to 66% | Never | Most flexible — any instance family/region/OS/tenancy |
| Savings Plans — EC2 Instance | 1 or 3 year ($/hr) | Up to 72% | Never | Specific instance family + region; any size/OS |
| Savings Plans — SageMaker | 1 or 3 year ($/hr) | Up to 64% | Never | SageMaker workloads |
| Spot Instances | None | Up to 90% | Yes — 2 min notice | Fault-tolerant, stateless, batch, flexible start time |
| Dedicated Host | 1 or 3 year (or On-Demand) | ~70% (reserved) | Never | BYOL (per-socket/core licensing), compliance |
| Dedicated Instance | Per-instance | ~10% premium | Never | Hardware dedicated to account; simpler than Dedicated Host |
| Capacity Reservations | None (refundable) | 0% (need RI or SP for discount) | Never | Guaranteed capacity in specific AZ |

### Reserved Instance Details

| Feature | Standard RI | Convertible RI |
|---|---|---|
| Discount (1yr all-upfront) | ~40% | ~31% |
| Discount (3yr all-upfront) | ~72% | ~66% |
| Scope | Regional (flexible AZ) or Zonal (specific AZ) | Regional only |
| Change instance type | No | Yes — can exchange for different type/family/OS/tenancy |
| Sell on Marketplace | Yes | No |
| Buy on Marketplace | Yes | No |

**Payment options for RI and Savings Plans:**
- **All Upfront:** Maximum discount
- **Partial Upfront:** Moderate discount
- **No Upfront:** Lowest discount; monthly billing

### Savings Plans Details

| Feature | Compute SP | EC2 Instance SP |
|---|---|---|
| Flexibility | Any instance family, size, region, OS, tenancy | Specific instance family + region only |
| Also covers | Lambda, Fargate | EC2 only |
| Max discount | ~66% | ~72% |
| Can sell | No | No |
| Commitment unit | $/hour | $/hour |

**Savings Plans vs Reserved Instances:**
- SP committed in **$/hr** — any qualifying usage up to that rate gets the discount.
- SP automatically applies to matching usage — no need to manage instance assignments.
- SP cannot be sold on Marketplace; standard RI can.
- Compute SP is more flexible than any RI type.

### Spot Instance Key Facts

| Fact | Details |
|---|---|
| Discount | Up to 90% vs On-Demand |
| Interruption notice | 2-minute warning via EC2 metadata + CloudWatch event |
| Interruption behavior | Stop, hibernate, or terminate (you choose) |
| Spot price | Market price set by AWS; changes dynamically |
| Spot Fleet | Mix of On-Demand + Spot across instance types/AZs to meet target capacity |
| Spot Blocks | Reserved for 1–6 hours without interruption (deprecated) |

**Good for Spot:** Batch processing, CI/CD workers, data analytics, image/video rendering, ML training, stateless web services.
**Bad for Spot:** Databases, stateful applications, production web servers requiring SLA guarantees.

### Dedicated Host vs Dedicated Instance

| Feature | Dedicated Host | Dedicated Instance |
|---|---|---|
| Physical server control | Yes — entire physical server | No — instances on dedicated hardware |
| BYOL licensing | Yes — socket/core/VM licensing | No |
| Visibility | Host ID, socket count, core count | No host visibility |
| Billing | Per host (flat rate) | Per instance |
| Compliance | Highest isolation | Account-level isolation |
| Cost | Most expensive option | Premium over regular On-Demand |

### Capacity Reservations

- Reserves capacity in a **specific AZ** for a specific instance type.
- You pay for reserved capacity whether you use it or not (On-Demand rates).
- No discount unless combined with Regional RI or Savings Plan.
- Use to guarantee capacity for disaster recovery or critical workloads.

---

## S3 Cost Factors

### Storage Costs by Class

| Storage Class | Per GB/Month | Min Storage Duration | Min Object Size |
|---|---|---|---|
| S3 Standard | ~$0.023 | None | None |
| S3 Standard-IA | ~$0.0125 | 30 days | 128 KB |
| S3 One Zone-IA | ~$0.01 | 30 days | 128 KB |
| S3 Glacier Instant Retrieval | ~$0.004 | 90 days | 128 KB |
| S3 Glacier Flexible Retrieval | ~$0.0036 | 90 days | 40 KB |
| S3 Glacier Deep Archive | ~$0.00099 | 180 days | 40 KB |
| S3 Intelligent-Tiering | Varies by tier | None | None (monitoring fee for objects >128 KB) |

**Minimum storage duration charges:** If you delete an object before the minimum duration, you still pay for the full minimum period.

### S3 Request and Data Retrieval Costs

| Operation | Cost Tier |
|---|---|
| PUT, COPY, POST, LIST | More expensive than GET |
| GET, SELECT | Cheaper than PUT |
| Data retrieval from IA classes | Per GB retrieval fee |
| Glacier retrieval | Per GB + per request (varies by speed) |
| S3 Select | Per GB scanned + per GB returned |

### S3 Intelligent-Tiering

- Monitoring fee: $0.0025 per 1,000 objects monitored (only for objects > 128 KB).
- Automatically moves objects between frequent and infrequent tiers.
- No retrieval fees within Intelligent-Tiering.
- Archive tiers available (90-day and 180-day min).
- Best for unpredictable access patterns.

---

## Data Transfer Costs — Critical Table

| Transfer Type | Cost |
|---|---|
| EC2 → Internet (outbound) | ~$0.09/GB (first 10 TB/month), tiered lower volume |
| EC2 → same AZ (private IP) | FREE |
| EC2 → different AZ (same region) | $0.01/GB each direction = $0.02/GB total |
| EC2 → different region | ~$0.02/GB |
| S3 → Internet (outbound) | ~$0.09/GB |
| S3 → EC2 in same region | FREE |
| S3 → CloudFront | FREE (no data transfer charge origin to edge) |
| CloudFront → Internet | ~$0.085/GB (lower than direct S3/EC2) |
| Direct Connect → AWS | Discounted rates vs internet |
| VPC Gateway Endpoint (S3/DynamoDB) | FREE |
| VPC Interface Endpoint (PrivateLink) | Per-hour + per-GB charges |
| NAT Gateway data processing | $0.045/GB processed |

### Key Cost Optimization: NAT Gateway vs VPC Endpoints

- **Problem:** EC2 in private subnet → NAT Gateway → S3. NAT GW charges $0.045/GB processed.
- **Solution:** S3 Gateway Endpoint (free) eliminates NAT GW charges for S3 traffic.
- **DynamoDB** Gateway Endpoint is also FREE — same benefit.
- Interface endpoints (for other services) have hourly + per-GB charges — less dramatic savings.

---

## AWS Cost Visibility Tools

| Tool | Purpose | Key Features |
|---|---|---|
| Cost Explorer | Visualize and analyze costs | 12-month history, 12-month forecast, filters by service/tag/region/account |
| AWS Budgets | Alert on spend targets | Budget types: cost/usage/RI/SP; actual + forecasted alerts; up to 5 SNS actions |
| Cost & Usage Report (CUR) | Most granular data | Hourly line-item detail, delivered to S3, query with Athena |
| Billing Dashboard | Current month overview | Quick summary, credits, forecasted bill |
| Cost Anomaly Detection | ML-based unusual spend alerts | Detects anomalies by service/account/tag; sends alerts via SNS |

### AWS Cost Explorer Details

| Feature | Details |
|---|---|
| History | Up to 12 months of historical data |
| Forecast | Up to 12 months forward |
| Filters | Service, usage type, region, account, tag, instance type |
| Savings recommendations | RI and Savings Plan purchase recommendations |
| RI coverage | Shows % of usage covered by RIs |
| RI utilization | Shows % of purchased RIs being used |
| Resource-level | EC2 instance-level cost breakdown (extra cost) |
| Granularity | Daily or monthly |

### AWS Budgets Details

| Budget Type | What It Tracks | Alert Triggers |
|---|---|---|
| Cost budget | Dollar amount spent | Actual > threshold or Forecasted > threshold |
| Usage budget | Usage units (GB, hours, etc.) | Actual > threshold or Forecasted > threshold |
| RI utilization budget | % of RI hours used | Below utilization threshold |
| RI coverage budget | % of hours covered by RI | Below coverage threshold |
| Savings Plans budget | SP utilization or coverage | Below threshold |

- Up to **5 SNS notifications** per budget.
- **Budget actions:** Automatically apply IAM policies or Service Control Policies, or stop EC2/RDS instances when budget threshold exceeded.
- Supports **email notifications** directly without SNS.

### Cost Anomaly Detection

- Uses ML to learn normal spending patterns per service/account/cost category.
- Sends alerts via SNS when unexpected spend is detected.
- Can set dollar-threshold sensitivity (e.g., alert only if anomaly > $100).
- Free to use (no charge for the detection service).

---

## AWS Cost Allocation Tags

### Tag Types

| Type | Who Creates | Activation Required | Available In |
|---|---|---|---|
| User-defined (custom) | You | Yes — activate in Billing console | Cost Explorer, Budgets, CUR |
| AWS-generated | AWS (e.g., `aws:createdBy`) | Yes — activate in Billing console | Cost Explorer, Budgets, CUR |

**Process:**
1. Tag resources with cost allocation tags (e.g., `Environment=Production`, `Team=DataEngineering`).
2. Activate tags in Billing and Cost Management → Cost Allocation Tags.
3. Wait 24 hours for tags to appear in Cost Explorer.
4. Filter/group costs by tag.

**Best practice:** Tag everything — instances, buckets, databases, load balancers — with standardized tags from day one. Retroactive tagging is painful.

---

## AWS Compute Optimizer

| Feature | Details |
|---|---|
| Purpose | ML-based right-sizing recommendations |
| Supported resources | EC2, ASG, Lambda, EBS volumes, ECS Fargate tasks |
| Data requirement | Minimum 3 days of CloudWatch metrics (14 days recommended) |
| Cost | FREE service |
| Findings | Over-provisioned, under-provisioned, or optimized |
| Output | Recommended instance type with projected savings and performance risk |
| Enhanced infrastructure metrics | 3-month lookback (requires Compute Optimizer paid tier) |

**Compute Optimizer vs Trusted Advisor:** Both recommend right-sizing, but Compute Optimizer is more granular (per-instance ML model). Trusted Advisor gives broader, rule-based checks.

---

## AWS Trusted Advisor

| Check Category | Examples |
|---|---|
| Cost optimization | Underutilized EC2 instances, unassociated Elastic IPs, idle load balancers, underutilized RDS |
| Security | S3 bucket permissions, unrestricted ports (0.0.0.0/0), MFA on root, exposed access keys |
| Fault tolerance | No Multi-AZ on RDS, EBS volumes not backed up, low redundancy |
| Performance | High utilization EC2, CloudFront configuration, EBS IOPS throttling |
| Service limits | Usage approaching 80% of service limits |

### Trusted Advisor Access Tiers

| Support Plan | Checks Available |
|---|---|
| Basic / Developer | 7 core checks (security + service limits only) |
| Business | All checks + API access + CloudWatch integration |
| Enterprise | All checks + Organizational view for all accounts |

**Organizational view:** With Enterprise support, view Trusted Advisor check results across all accounts in AWS Organizations from a single dashboard.

---

## AWS Organizations Cost Features

### Consolidated Billing

| Benefit | Details |
|---|---|
| Single payment | One payment method for all accounts |
| Volume discounts | Aggregate usage for tiered pricing (S3, EC2 data transfer) |
| RI/SP sharing | RI and Savings Plans automatically apply across all accounts in org |
| Free tier pooling | Not shared — each account gets its own free tier |

**RI/SP sharing:** If Account A buys a Reserved Instance and Account B has matching usage, Account B gets the RI discount automatically. Can disable sharing per account.

### Service Control Policies (SCPs)

- Guardrails on what IAM actions are allowed in member accounts.
- **SCPs do NOT grant permissions** — they restrict maximum permissions.
- Can prevent members from disabling CloudTrail, changing billing settings, or leaving the organization.
- Applied to OUs (Organizational Units) or individual accounts.

---

## S3 Cost Optimization Strategies

| Strategy | Mechanism | Savings |
|---|---|---|
| Lifecycle policies | Automatically transition to cheaper storage class | Significant for infrequently accessed data |
| S3 Intelligent-Tiering | Automatic tiering for unknown access patterns | 40–68% vs Standard for cold objects |
| S3 Select | Retrieve only needed data with SQL | Reduces data transfer and processing cost |
| CloudFront in front of S3 | Cache at edge; origin data transfer is free | Reduces S3 requests and direct data transfer costs |
| Multipart upload cleanup | Lifecycle rule to abort incomplete multipart uploads | Eliminates storage charges for incomplete uploads |
| S3 Storage Lens | Identify unused buckets and over-provisioned storage | Free tier available; advanced metrics extra |

---

## Architecture Patterns for Cost Optimization

### Compute Cost Patterns

| Pattern | Implementation | Savings |
|---|---|---|
| Spot for batch | Spot Fleet for EMR, ECS tasks, Batch jobs | Up to 90% on compute |
| Savings Plan for baseline | Compute SP for predictable baseline | Up to 66% |
| ASG with mixed instances | On-Demand baseline + Spot for burst capacity | Significant at scale |
| Lambda for sporadic workloads | Pay only per invocation | Eliminate idle EC2 cost |
| Fargate Spot | Spot pricing for Fargate tasks | Up to 70% off Fargate On-Demand |

### Storage Cost Patterns

| Pattern | Implementation | Savings |
|---|---|---|
| EBS right-sizing | Compute Optimizer recommendations | Eliminate over-provisioned volumes |
| gp3 vs gp2 | Migrate to gp3 — same performance, 20% cheaper | 20% on EBS storage |
| S3 lifecycle to Glacier | Archive cold data after 90 days | Up to 95% vs Standard |
| Delete snapshots | Lifecycle to delete old EBS snapshots | Eliminate unnecessary snapshot storage |

### Network Cost Patterns

| Pattern | Implementation | Savings |
|---|---|---|
| VPC Gateway Endpoints | S3/DynamoDB endpoint — eliminate NAT GW charges | $0.045/GB on all S3/DynamoDB traffic through NAT GW |
| Same-AZ traffic | Keep tiers in same AZ where possible | $0.02/GB cross-AZ eliminated |
| CloudFront cache | Cache static assets at edge | Reduce S3 outbound + EC2 origin requests |
| Direct Connect | Predictable large data volumes | Lower per-GB vs internet egress |

---

## Exam Traps — Critical Distinctions

| Trap | Correct Answer |
|---|---|
| Spot for production web servers | BAD — Spot can be interrupted with 2-min notice; use On-Demand or RI |
| Convertible RI vs Standard RI discount | Convertible = up to 66%, Standard = up to 72%; Standard gives more discount |
| Savings Plans committed unit | $/hour — NOT instance count. Commit to $X/hr spend. |
| Savings Plans sold on Marketplace | FALSE — cannot sell Savings Plans; only Standard RIs can be sold |
| Compute SP covers Lambda/Fargate | TRUE — Compute SP is the most flexible and covers Lambda and Fargate too |
| NAT Gateway charges for S3 traffic | TRUE — $0.045/GB data processing. Fix: S3 Gateway VPC Endpoint (free). |
| VPC Gateway Endpoint cost | FREE for S3 and DynamoDB — always prefer endpoint over NAT GW |
| Trusted Advisor all checks on Basic plan | FALSE — only 7 core checks. Need Business or Enterprise support for all. |
| Compute Optimizer cost | FREE service — no charge to use |
| Cost Allocation Tags activate automatically | FALSE — must manually activate in Billing console before they appear |
| Dedicated Host vs Dedicated Instance for BYOL | Dedicated HOST — provides per-socket/per-core visibility needed for BYOL licensing |
| Capacity Reservations provide discount | FALSE — they guarantee capacity but charge On-Demand rates unless combined with RI or SP |
| RI sharing in Organizations | Automatic by default — can be disabled per account |
| All Upfront RI vs No Upfront RI | All Upfront = maximum discount; No Upfront = minimum discount, monthly billing |
