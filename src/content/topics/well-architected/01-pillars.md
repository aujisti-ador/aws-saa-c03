---
title: "Well-Architected Framework"
order: 0
topicTitle: "AWS Well-Architected Framework"
topicDomain: "resilient"
topicService: "Well-Architected"
topicOrder: 16
topicSummary: "The six pillars — Operational Excellence, Security, Reliability, Performance, Cost Optimization, and Sustainability."
topicTags: ["well-architected", "pillars", "best-practices", "design"]
---

## The Six Pillars (with Key Design Principles per Pillar)

### 1. Operational Excellence
Design principles:
- **Infrastructure as Code:** CloudFormation, CDK — version-controlled, repeatable, reversible changes
- **Small frequent reversible changes** rather than large infrequent releases
- **Refine operations procedures frequently:** simulate failures, run game days
- **Anticipate failure:** pre-mortem analysis, design for failure
- **Learn from all operational events and failures:** post-incident reviews, blameless culture

Key services: CloudWatch, X-Ray, CloudTrail, Systems Manager (OpsCenter, Run Command, Patch Manager), AWS Config, CodePipeline/CodeDeploy

### 2. Security
Design principles:
- **Implement a strong identity foundation:** least privilege, separation of duties, IAM roles over users, no long-term static credentials
- **Enable traceability:** CloudTrail, VPC Flow Logs, Config recording, CloudWatch Logs
- **Apply security at all layers:** edge (CloudFront/WAF), VPC (NACLs/SGs), application, data (encryption at rest/transit)
- **Automate security best practices:** Config Rules + SSM Remediation, GuardDuty automated response via EventBridge → Lambda
- **Protect data in transit and at rest:** ACM (TLS), KMS (encryption keys), Macie (PII detection in S3), Inspector (vulnerability scanning)
- **Keep people away from data:** use automation, avoid direct access to production data
- **Prepare for security events:** IR plan, isolate compromised instances (modify SG), snapshot before forensics

Key services: IAM, KMS, ACM, GuardDuty, Inspector, Macie, WAF, Shield, Security Hub, Detective

### 3. Reliability
Design principles:
- **Recover from infrastructure or service disruptions automatically:** Health checks, Auto Scaling, Route 53 failover
- **Test recovery procedures:** use automation to simulate failures (Chaos Engineering with AWS FIS)
- **Scale horizontally to reduce impact of single point of failure:** ASG + ALB, distributed architecture
- **Stop guessing capacity:** auto-scaling based on demand, CloudWatch alarms to drive scaling
- **Manage change in automation:** IaC for all changes, no manual console changes in production

Key services: Route 53 (health checks + failover routing), Auto Scaling, Multi-AZ RDS, S3 (11 9s durability), CloudWatch, Backup, Elastic Disaster Recovery

DR Strategies (RTO/RPO table):
- **Backup & Restore:** highest RTO/RPO (hours), cheapest, restore from S3/Backup, no active infrastructure
- **Pilot Light:** RTO/RPO minutes to hours, core services running (DB), scale up on disaster
- **Warm Standby:** RTO/RPO minutes, scaled-down full replica running, scale up on failover
- **Multi-Site Active/Active:** RTO/RPO near-zero, highest cost, traffic split across regions, Route 53 latency/weighted routing

### 4. Performance Efficiency
Design principles:
- **Democratize advanced technologies:** use managed services (Aurora, Redshift, SageMaker) instead of building from scratch
- **Go global in minutes:** deploy in multiple regions with CloudFormation
- **Use serverless architectures:** Lambda, Fargate, Aurora Serverless, API Gateway
- **Experiment more often:** A/B testing with Route 53 weighted routing or CodeDeploy canary
- **Consider mechanical sympathy:** choose the right tool — read-heavy → ElastiCache, analytics → Redshift, search → OpenSearch

Key services: CloudFront, ElastiCache, Aurora, Auto Scaling, Lambda, Fargate, EBS io2, Placement Groups

### 5. Cost Optimization
Design principles:
- **Implement cloud financial management:** tagging strategy, cost allocation, showback/chargeback
- **Adopt a consumption model:** pay only for what you use, stop/start dev environments
- **Measure overall efficiency:** Cost Explorer, Budgets, Compute Optimizer
- **Stop spending money on undifferentiated heavy lifting:** managed services vs self-managed
- **Analyze and attribute expenditure:** resource tags, Cost Explorer per-team/project filtering

Key services: Cost Explorer, Budgets, Savings Plans, Reserved Instances, Spot, Compute Optimizer, Trusted Advisor, S3 Intelligent-Tiering, EBS gp3, Lambda (pay-per-request)

### 6. Sustainability
Design principles:
- **Understand your impact:** use Customer Carbon Footprint Tool
- **Maximize utilization:** right-sizing, eliminate idle resources
- **Adopt modern managed services:** use efficient managed services instead of EC2
- **Use managed services to share resources:** Fargate, Lambda share underlying hardware
- **Use higher-level programming languages:** Lambda runtime selection
- **Reduce downstream impact:** minimize data transfer, use CDN (CloudFront) to reduce origin load

Key services: Compute Optimizer, Graviton processors (ARM, 40% better price-performance), Fargate/Lambda (no idle capacity), S3 lifecycle (reduce storage)

## AWS Well-Architected Tool
- Free AWS service to review workloads against the 6 pillars
- Answer questions per pillar → get HRIs (High Risk Issues) and MRIs (Medium Risk Issues)
- Generate improvement plan with prioritized recommendations
- Lens catalog: SaaS Lens, Serverless Lens, Machine Learning Lens, etc.

## Design Principles Summary Table
| Pillar | Key Principle | Common AWS Services |
|--------|--------------|---------------------|
| Operational Excellence | Automate operations | CloudWatch, SSM, CodePipeline |
| Security | Least privilege, defense in depth | IAM, KMS, GuardDuty, WAF |
| Reliability | Auto-recover, test recovery | Route 53, ASG, Multi-AZ, FIS |
| Performance | Right tool for workload | CloudFront, ElastiCache, Lambda |
| Cost Optimization | Right-size, match consumption | Savings Plans, Spot, Compute Optimizer |
| Sustainability | Minimize environmental impact | Graviton, Fargate, S3 lifecycle |

## Exam Traps
- **Backup & Restore** is cheapest DR but highest RTO — use when budget is primary constraint
- **Pilot Light** keeps ONLY core components (DB) running; NOT a warm standby
- **Warm Standby** is a scaled-down but fully functional environment
- **Multi-Site Active/Active** is most expensive and provides lowest RTO/RPO
- **Well-Architected does NOT prevent changes;** it reviews and recommends
- **Sustainability is the 6th pillar** (added in 2021) — often asked which pillar Graviton/ARM belongs to
- **AWS FIS** (Fault Injection Simulator) = AWS chaos engineering tool for Reliability pillar testing
