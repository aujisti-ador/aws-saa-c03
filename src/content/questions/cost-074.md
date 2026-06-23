---
id: "cost-074"
domain: "cost-optimized"
service: "Cost Management"
difficulty: "hard"
type: "single"
options:
  A: "AWS Cost Explorer with daily granularity filtering by service"
  B: "AWS Budgets anomaly alerts configured per service"
  C: "AWS Cost Anomaly Detection with a monitor scoped to individual AWS services"
  D: "Amazon CloudWatch with custom metrics that track daily AWS billing totals"
answer: ["C"]
tags: ["cost-anomaly-detection", "ml", "cost-management", "anomaly", "monitoring"]
---

A large enterprise runs hundreds of microservices across multiple AWS accounts. Occasionally a misconfigured service causes unexpected cost spikes — for example, a logging misconfiguration that generates 100× normal CloudWatch Logs ingestion, costing thousands of extra dollars before anyone notices. The team wants an automated ML-based system that detects unusual spending patterns on individual AWS services without requiring them to define static thresholds for every service. Which solution meets this requirement?

### Explanation

**C is correct.** AWS Cost Anomaly Detection uses machine learning to learn your historical spending patterns for each AWS service (or account, member account, or cost category) and automatically detects statistically anomalous spending without requiring manually defined thresholds. It adapts to seasonal patterns, growth trends, and usage variations. When an anomaly is detected (e.g., CloudWatch Logs cost spiking 100×), it sends alerts via SNS or email with root cause analysis. Service-level monitors scope detection to individual services, enabling precise attribution of the anomaly.

**A is wrong** because AWS Cost Explorer with daily granularity is a manual analysis tool — you must log in, query, and visually interpret charts. It does not proactively detect or alert on anomalies. You would need to check it manually every day to catch spikes, which does not scale across hundreds of services.

**B is wrong** because AWS Budgets anomaly alerts require you to configure a budget with a defined threshold per service. For hundreds of microservices with variable and growing baselines, maintaining accurate static budget thresholds for every service is operationally impractical and will generate both false positives (threshold too low) and missed alerts (threshold too high). Cost Anomaly Detection's ML approach eliminates the need for manual threshold management.

**D is wrong** because CloudWatch does not natively track AWS billing metrics at per-service granularity in real time. The `EstimatedCharges` metric in CloudWatch is delayed and represents total account charges, not per-service anomalies. Creating custom metrics to replicate this functionality at per-service granularity would require significant custom engineering and would still not benefit from ML-based anomaly detection.
