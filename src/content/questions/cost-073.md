---
id: "cost-073"
domain: "cost-optimized"
service: "Cost Management"
difficulty: "medium"
type: "single"
options:
  A: "AWS Cost Explorer to set a spending limit that automatically terminates resources when exceeded"
  B: "AWS Budgets to create a cost budget with an SNS alert when forecasted spend is projected to exceed $10,000"
  C: "AWS Trusted Advisor to monitor costs and send email alerts when thresholds are breached"
  D: "Amazon CloudWatch billing alarms to alert when the current month spend exceeds $10,000"
answer: ["B"]
tags: ["aws-budgets", "cost-management", "alerts", "forecasting"]
---

A startup wants to receive an automated alert when their projected AWS spend for the current month is forecast to exceed $10,000, so they can take action before the bill arrives. The team wants to be notified via email when the forecast crosses the threshold, not just when actual charges have already exceeded it. Which AWS service and configuration MOST directly meets this requirement?

### Explanation

**B is correct.** AWS Budgets allows you to create budgets based on cost, usage, Savings Plans, or RI utilization. Critically, Budgets supports **forecasted** threshold alerts — it uses historical and current usage data to predict whether you will exceed your budget by end of month, then notifies you proactively before the actual charges occur. You can configure email and SNS notifications triggered when forecasted spend is projected to exceed the defined threshold. This is exactly the proactive alerting capability described in the scenario.

**A is wrong** because AWS Cost Explorer is an analysis and visualization tool for understanding historical and current spending patterns. It does not provide automated alerts, enforce spending limits, or terminate resources. Cost Explorer generates reports and graphs but cannot trigger notifications.

**C is wrong** because AWS Trusted Advisor provides best practice checks across cost optimization, security, performance, and fault tolerance. While it has some cost-related checks (idle EC2 instances, unused Elastic IPs), it does not provide custom threshold-based billing alerts or forecasted spend notifications.

**D is wrong** because Amazon CloudWatch billing alarms monitor the `EstimatedCharges` metric, which reflects actual (accumulated) charges — not forecasted future spend. A CloudWatch billing alarm alerts you after charges have already exceeded the threshold during the month. For proactive forecasted alerting before charges are incurred, AWS Budgets is the correct tool.
