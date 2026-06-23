---
id: "cost-033"
domain: "cost-optimized"
service: "Cost Management"
difficulty: "easy"
type: "single"
options:
  A: "Enable AWS Cost Explorer and review the daily spend graph each morning."
  B: "Configure AWS Budgets to send an alert when actual or forecasted spend exceeds a defined threshold."
  C: "Enable AWS Cost Anomaly Detection to automatically identify unusual spending patterns using machine learning."
  D: "Use AWS Trusted Advisor to check for cost optimization findings weekly."
answer: ["C"]
tags: ["cost-anomaly-detection", "budgets", "cost-explorer", "cost-management"]
---

A company wants to be automatically alerted when unexpected spikes in AWS spending occur—for example, if a misconfigured Auto Scaling group launches hundreds of unneeded instances overnight. The team does not know in advance what the normal spend threshold should be, as it varies by service and time of month. Which AWS service BEST addresses this requirement?

### Explanation

**C is correct.** AWS Cost Anomaly Detection uses machine learning to establish a baseline of normal spending patterns for each AWS service, linked account, cost category, or cost allocation tag. It then continuously monitors spend and automatically alerts you when actual costs deviate significantly from the expected pattern—without requiring you to define a fixed threshold. This makes it ideal for detecting unexpected charges like runaway Auto Scaling events, accidental public data transfers, or forgotten test resources, especially when normal spend is variable and hard to predict with a static budget.

**A is wrong** — Reviewing Cost Explorer daily is a manual, reactive process. A runaway spend event overnight could incur thousands of dollars before a human reviews the next morning. This does not provide automated alerting.

**B is wrong** — AWS Budgets alerts are effective when you know what a normal threshold looks like and want to be notified when you exceed it. However, for variable workloads, setting a meaningful threshold is difficult—too low causes false alarms; too high misses genuine anomalies. Budgets do not adapt automatically to normal spending patterns.

**D is wrong** — Trusted Advisor cost checks identify optimization opportunities (e.g., idle instances, underutilized Reserved Instances) but run on a fixed schedule and do not provide real-time anomaly detection for unexpected spending spikes.
