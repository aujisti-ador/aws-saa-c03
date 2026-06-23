---
id: "perf-101"
domain: "performant"
service: "ECS"
difficulty: "medium"
type: "single"
options:
  A: "Task Role — grants permissions to the ECS agent to pull the container image from ECR and send logs to CloudWatch"
  B: "Task Execution Role — grants permissions to the application code running inside the container to call AWS APIs like S3 and DynamoDB"
  C: "Task Execution Role — grants permissions to the ECS agent to pull images, retrieve secrets, and publish logs on behalf of the task"
  D: "Task Role — grants permissions to the ECS agent; Task Execution Role grants permissions to the application code inside the container"
answer: ["C"]
tags: ["ecs", "task-role", "task-execution-role", "iam", "permissions"]
---

A DevOps team is configuring IAM permissions for a new ECS service. The containerized application needs to read from an S3 bucket and write to a DynamoDB table. Additionally, the ECS agent needs to pull the container image from ECR and ship container logs to CloudWatch Logs. Which IAM role handles the ECS agent's infrastructure permissions?

### Explanation

**C is correct.** The Task Execution Role is the IAM role assumed by the ECS container agent (and Fargate agent) to perform infrastructure-level actions on behalf of the task. This includes: pulling container images from Amazon ECR, retrieving secrets from Secrets Manager or Parameter Store (for environment variables), and publishing container logs to CloudWatch Logs. The Task Execution Role is an ECS/Fargate agent concern — the application code inside the container never directly uses it.

**A is wrong.** This answer swaps the two roles. The Task Role (not the Task Execution Role) is what the application code inside the container uses to call AWS APIs. The ECS agent uses the Task Execution Role. The statement incorrectly describes the Task Execution Role's function as the Task Role.

**B is wrong.** The Task Execution Role does not grant permissions to application code inside the container. That is the purpose of the Task Role. The Task Role is an IAM role whose credentials are exposed to the application via the ECS metadata endpoint (similar to EC2 instance profile credentials), allowing application code to call S3, DynamoDB, etc.

**D is wrong.** This answer fully reverses the correct definitions. The Task Role grants permissions to the application code inside the container (e.g., S3 and DynamoDB access). The Task Execution Role grants permissions to the ECS agent for infrastructure operations (ECR image pull, CloudWatch Logs, Secrets Manager). The description in D has them backwards.
