---
id: "cost-006"
domain: "cost-optimized"
service: "CloudWatch"
difficulty: "easy"
type: "single"
options:
  A: "AWS Trusted Advisor"
  B: "AWS Cost Explorer"
  C: "AWS Budgets"
  D: "Amazon CloudWatch billing alarms"
answer: ["C"]
tags: ["cost", "budgets", "billing", "alerts"]
---

A company wants to receive an email alert when their monthly AWS spending forecast exceeds $5,000, giving the team time to take action before the billing cycle ends. Which AWS service provides this capability?

### Explanation

**C is correct.** AWS Budgets allows you to set custom cost and usage thresholds and receive alerts via email or SNS when actual or *forecasted* spend approaches or exceeds the budget. You can create a budget for $5,000/month and configure an alert at 80% actual ($4,000) and 100% forecasted ($5,000), giving the team advance notice. Budgets can also trigger automated actions (like applying an IAM policy to restrict spending).

**A is wrong** because Trusted Advisor provides cost optimization recommendations (e.g., "these EC2 instances are underutilized"), but it doesn't provide real-time billing alerts or forecasted spend notifications.

**B is wrong** because Cost Explorer provides historical cost analysis and 12-month forecasting as a visualization tool. You can explore spending trends but it doesn't send proactive alerts when a threshold is crossed.

**D is wrong** because CloudWatch billing alarms trigger on actual estimated charges (not forecast) when they exceed a threshold. They work but are less sophisticated than AWS Budgets — they don't support forecasted spend alerting or multi-account consolidated billing budgets.
