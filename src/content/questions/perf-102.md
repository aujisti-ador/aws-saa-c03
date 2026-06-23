---
id: "perf-102"
domain: "performant"
service: "ECS"
difficulty: "medium"
type: "single"
options:
  A: "Scale the ECS service based on the number of SQS messages using ApproximateNumberOfMessagesVisible"
  B: "Scale the ECS service using the ECSServiceAverageCPUUtilization metric with a target of 70%"
  C: "Scale the ECS service using a scheduled scaling action at peak traffic hours"
  D: "Scale the ECS service using the ALBRequestCountPerTarget metric from the Application Load Balancer"
answer: ["D"]
tags: ["ecs", "auto-scaling", "alb", "RequestCountPerTarget", "scaling"]
---

An ECS service runs a web API behind an Application Load Balancer. The team has observed that CPU utilization is not a reliable indicator of when to scale — some requests are I/O bound and CPU stays low even during high traffic. The team wants to scale based on the number of requests each running task is handling. Which scaling metric most directly reflects this?

### Explanation

**D is correct.** The ALBRequestCountPerTarget metric measures the average number of requests per registered ECS task in the target group. This directly reflects how many requests each task instance is handling, making it an excellent scaling trigger for web APIs where load correlates with request count rather than CPU. When each task receives more requests than the target threshold, ECS Auto Scaling adds more tasks. This metric is available through Application Auto Scaling and integrates natively with ALB target groups.

**A is wrong.** SQS ApproximateNumberOfMessagesVisible is an appropriate metric for worker services consuming messages from an SQS queue. The scenario describes a web API behind an ALB, not a queue-based worker. There is no SQS queue in this architecture.

**B is wrong.** CPU utilization is a common scaling metric, but the team has already identified that CPU is not a reliable indicator for their workload. I/O-bound request handling keeps CPU artificially low even under high load, meaning CPU-based scaling would fail to add capacity when needed.

**C is wrong.** Scheduled scaling is appropriate when traffic patterns are highly predictable and known in advance (e.g., a daily peak between 9 AM and 5 PM). The question describes a situation where the team wants dynamic scaling based on real-time request load, not a predictable schedule.
