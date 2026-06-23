---
id: "cost-035"
domain: "cost-optimized"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "Run the batch jobs on EC2 On-Demand Instances behind an SQS queue, with Auto Scaling triggered by the queue depth."
  B: "Run the batch jobs as ECS Fargate On-Demand tasks triggered by EventBridge Scheduler."
  C: "Use an SQS queue to buffer job requests and process them with EC2 Spot Instances in an Auto Scaling group, using capacity-optimized Spot allocation."
  D: "Run the batch jobs on a single large Reserved Instance sized for peak throughput."
answer: ["C"]
tags: ["sqs", "spot", "auto-scaling", "batch", "architecture", "cost"]
---

A company needs to process a variable number of image transcoding jobs. Jobs arrive unpredictably throughout the day in batches ranging from 10 to 10,000. Each job takes 2–5 minutes to process and is independent. The system must process all jobs within 30 minutes of receipt. Jobs are idempotent and can be safely retried. The company wants the MOST cost-effective architecture.

### Explanation

**C is correct.** This architecture is a classic cost-optimized batch processing pattern on AWS. SQS decouples job submission from processing, buffers jobs during demand spikes, and provides built-in retry via visibility timeout and dead-letter queues. An EC2 Auto Scaling group scales the number of Spot Instance workers based on the SQS queue depth metric (via a custom CloudWatch metric or target tracking policy). Spot Instances provide up to 90% cost savings over On-Demand. The capacity-optimized Spot allocation strategy selects pools with the most available capacity, minimizing interruption likelihood. Because jobs are idempotent and retryable, Spot interruptions are handled gracefully by returning the message to the queue.

**A is wrong** — The SQS + Auto Scaling pattern with On-Demand Instances is architecturally sound but significantly more expensive than using Spot Instances. Since the jobs are fault-tolerant and retryable, there is no justification for paying On-Demand rates when Spot is available.

**B is wrong** — ECS Fargate On-Demand tasks can handle batch workloads but are more expensive than Spot Instances for large-scale processing. Fargate also has a cold start time for container scheduling and a minimum billing duration that makes it less cost-effective for very short tasks. Fargate Spot would be a better choice, but this option specifies On-Demand.

**D is wrong** — A single Reserved Instance sized for peak throughput is the most expensive and inflexible option. It cannot parallelize processing across 10,000 jobs simultaneously, and it pays the full Reserved Instance rate even when the queue is empty. This violates the elasticity principle needed for variable workloads.
