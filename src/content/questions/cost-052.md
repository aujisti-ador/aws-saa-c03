---
id: "cost-052"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Create an Amazon EventBridge scheduled rule that invokes an AWS Lambda function to stop instances at 7 PM and start them at 8 AM on weekdays"
  B: "Create an AWS Config rule to automatically stop idle instances outside business hours"
  C: "Enable AWS Cost Explorer rightsizing recommendations and apply them to dev instances"
  D: "Purchase 1-year No Upfront Reserved Instances for the development instances to reduce hourly cost"
answer: ["A"]
tags: ["eventbridge", "lambda", "dev-test", "scheduler", "cost-optimization"]
---

A company has 80 EC2 development and test instances that are only used by engineers Monday through Friday from 8 AM to 7 PM local time. Currently the instances run 24 hours a day, 7 days a week. A solutions architect wants to reduce EC2 costs by automatically stopping these instances outside of business hours. Which solution is MOST cost-effective and operationally simple?

### Explanation

**A is correct.** Amazon EventBridge Scheduler (or cron-based EventBridge rules) can trigger AWS Lambda functions on a schedule. A Lambda function using the EC2 `stop-instances` API call can stop instances at 7 PM and the `start-instances` API can restart them at 8 AM on weekdays. This reduces running hours from 168/week to approximately 55/week — a savings of about 67% on EC2 compute costs with no architectural changes.

**B is wrong** because AWS Config is a compliance and configuration change tracking service, not an automation engine for operational actions like stopping instances. Config rules evaluate configurations against desired states and flag non-compliance but cannot directly stop EC2 instances.

**C is wrong** because Compute Optimizer right-sizing recommendations address instance type selection for performance-cost fit, not runtime schedules. Right-sizing reduces per-hour cost but does nothing about the hours wasted when instances run overnight and on weekends.

**D is wrong** because Reserved Instances provide a discount on the hourly rate but you still pay for every hour the instance exists in a running or stopped state (note: stopped instances on EBS do not incur EC2 hourly charges, but you pay if instances are running). More importantly, RIs provide discounts only on the hourly run rate — eliminating idle running hours via scheduling saves far more than a 30–60% discount on hours that are still being charged.
