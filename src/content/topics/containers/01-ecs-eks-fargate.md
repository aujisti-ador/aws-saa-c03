---
title: "ECS, EKS & Fargate"
order: 0
topicTitle: "Containers: ECS, EKS & Fargate"
topicDomain: "performant"
topicService: "ECS"
topicOrder: 11
topicSummary: "ECS vs EKS, launch type comparison, task definitions, service auto scaling, IAM roles, and container networking."
topicTags: ["ecs", "eks", "fargate", "containers", "task-definition", "service-discovery"]
---

## Container Services — High-Level Comparison

| Service | What It Is | When to Use |
|---|---|---|
| **ECS** | AWS-native container orchestrator | AWS-first, no Kubernetes requirement, simpler ops |
| **EKS** | Managed Kubernetes control plane | Kubernetes workloads, multi-cloud portability, existing K8s expertise |
| **Fargate** | Serverless compute engine for containers | No EC2 management desired, works with ECS or EKS |
| **ECR** | Managed Docker image registry | Store and deploy container images within AWS |
| **ECS Anywhere** | Run ECS tasks on on-premises/external servers | Hybrid cloud, on-prem container management |

---

## ECS Core Concepts

### ECS Object Hierarchy
```
Cluster
  └── Service (desired count of tasks, scaling, ALB integration)
        └── Task (running instance of a task definition)
              └── Container(s) (one or more per task)
```

### Task Definition
- **Blueprint** for running containers — not a running instance
- Specifies: container image(s), CPU/memory allocation, port mappings, environment variables, volumes, logging configuration, IAM role, network mode
- **Versioned** — each update creates a new revision
- Supports **multiple containers** (sidecar pattern — e.g., app container + logging sidecar)
- CPU units: 256 (.25 vCPU) to 16384 (16 vCPU) for Fargate; flexible for EC2
- Memory: 512 MB to 120 GB for Fargate (must be compatible with CPU)

### Fargate-Compatible CPU/Memory Combinations

| CPU | Memory Options |
|---|---|
| 256 (.25 vCPU) | 512 MB, 1 GB, 2 GB |
| 512 (.5 vCPU) | 1 GB – 4 GB |
| 1024 (1 vCPU) | 2 GB – 8 GB |
| 2048 (2 vCPU) | 4 GB – 16 GB |
| 4096 (4 vCPU) | 8 GB – 30 GB |
| 8192 (8 vCPU) | 16 GB – 60 GB |
| 16384 (16 vCPU) | 32 GB – 120 GB |

---

## ECS Launch Types

### EC2 Launch Type
- You provision and manage the **EC2 instances** in the ECS cluster
- **ECS Agent** runs on each EC2 instance, registers it with the cluster
- ECS Agent must be running (use ECS-optimized AMI — pre-installed)
- Greater control: choose instance type, use reserved/spot instances, access to GPU
- Lower cost at scale (especially with Reserved Instances or Savings Plans)
- Must manage patching, scaling (EC2 Auto Scaling Group), and capacity planning

### Fargate Launch Type
- **Serverless** — no EC2 instances to provision, patch, or manage
- Define CPU and memory per task — AWS provisions and runs the task
- Pay per vCPU-second and GB-second of memory (no idle EC2 costs)
- Simpler ops, faster to start using, better for variable/unpredictable workloads
- Slightly more expensive than EC2 at sustained high load
- Each task gets its own **ENI** (awsvpc network mode is mandatory)

### Launch Type Decision Tree

```
Need containers?
├── No → Lambda
└── Yes
    ├── Kubernetes required? → EKS
    └── No Kubernetes needed?
        ├── Want minimal infra management? → Fargate
        └── Need max control/cost efficiency at scale? → ECS on EC2
```

---

## IAM Roles for ECS — Critical Distinction

Two separate IAM roles, both often required:

| Role | Who Uses It | What It Does | Required When |
|---|---|---|---|
| **Task Role** | Container code | Permissions for app logic (S3, DynamoDB, SQS, etc.) | App needs to call AWS APIs |
| **Task Execution Role** | ECS Agent / Fargate infrastructure | Pull images from ECR, write logs to CloudWatch, retrieve secrets from Secrets Manager | Always (ECR + CloudWatch) |
| **EC2 Instance Profile** | EC2 instance | Allows ECS Agent on EC2 to register and communicate | EC2 launch type only |

> Exam trap: If a container cannot pull an image from ECR → check the **Task Execution Role**, not the Task Role. If the application cannot write to S3 → check the **Task Role**.

### Task Execution Role Required Policies
- `AmazonECSTaskExecutionRolePolicy` (managed policy) — covers ECR pull and CloudWatch Logs
- Additional permissions needed for: Secrets Manager (`secretsmanager:GetSecretValue`), SSM Parameter Store (`ssm:GetParameters`)

---

## ECS Networking Modes

| Network Mode | Launch Type Support | Description | Use Case |
|---|---|---|---|
| **awsvpc** | EC2 + Fargate | Each task gets its own ENI and private IP | Recommended — SG per task, full VPC control |
| **bridge** | EC2 only | Docker bridge network, dynamic port mapping via NAT | Legacy EC2, many containers per host |
| **host** | EC2 only | Container shares host network namespace | High performance, but no port isolation |
| **none** | EC2 only | No network access | Batch jobs needing no network |

**awsvpc mode:** mandatory for Fargate. Each task gets its own Security Group — you can control task-level traffic (not just host-level). Consumes one ENI per task (watch ENI limits on EC2 instances if using awsvpc on EC2).

---

## ECS Service Auto Scaling

ECS Service Auto Scaling scales the **number of tasks** (not EC2 instances — that's EC2 Auto Scaling).

### Scaling Policies

| Policy Type | How It Works | Use Case |
|---|---|---|
| **Target Tracking** | Maintain a target metric value (e.g., CPU at 70%) | Most common, self-adjusting |
| **Step Scaling** | Scale by steps based on CloudWatch alarm thresholds | Precise control over scale-in/out amounts |
| **Scheduled Scaling** | Scale at specific times (cron or one-time) | Predictable load patterns |

**Metrics for ECS Target Tracking:**
- `ECSServiceAverageCPUUtilization`
- `ECSServiceAverageMemoryUtilization`
- `ALBRequestCountPerTarget` (from ALB target group)

### Cluster Capacity (EC2 Launch Type)
- ECS Service Auto Scaling scales tasks, but EC2 instances must also scale
- Use **ECS Cluster Auto Scaling** with **Capacity Provider** + **Auto Scaling Group (ASG)** to automatically add/remove EC2 instances based on task demand

---

## Capacity Providers

Capacity Providers let you mix compute backends with defined weights and base values.

| Provider Type | Description |
|---|---|
| **FARGATE** | Standard Fargate tasks |
| **FARGATE_SPOT** | Spot-priced Fargate (up to 70% cheaper, can be interrupted) |
| **EC2 ASG** | EC2 Auto Scaling Group for EC2 launch type |

**Strategy fields:**
- **Base:** minimum number of tasks on this provider before weight applies
- **Weight:** proportional distribution of tasks across providers

**Example:** Base=1 on FARGATE, Weight=1 on FARGATE + Weight=3 on FARGATE_SPOT → 1 task always on regular Fargate, then 1:3 ratio after that.

---

## Fargate Spot

- Uses **AWS Spot capacity** for Fargate tasks — up to **70% cost reduction**
- Tasks can be **interrupted** with a **2-minute warning** (SIGTERM signal to container)
- **Use for:** batch processing, data transformation, dev/test workloads, fault-tolerant jobs
- **Do NOT use for:** production stateful services, databases, anything that cannot tolerate interruption
- Configure via Capacity Provider strategy in ECS Service or standalone task

---

## ECS + ALB Integration

- ECS Service registers tasks as targets in an **ALB Target Group**
- **Dynamic port mapping** (bridge mode on EC2): ALB automatically discovers container ports — multiple containers on same EC2 can expose same container port
- **awsvpc mode**: each task gets its own IP — static port mappings work cleanly
- **Path-based routing**: different ALB rules for different ECS services (e.g., `/api/*` → service A, `/admin/*` → service B)
- **Health checks**: ALB performs health checks on task container port

### Application Load Balancer vs Network Load Balancer for ECS

| Feature | ALB | NLB |
|---|---|---|
| Layer | 7 (HTTP/HTTPS) | 4 (TCP/UDP/TLS) |
| Path/host routing | Yes | No |
| WebSocket support | Yes | Yes |
| gRPC | Yes | Yes (TCP passthrough) |
| Static IP | No (use NLB) | Yes |
| Ultra-low latency | No | Yes |

---

## Service Connect (ECS Service Mesh)

- Built-in **service discovery and communication** for ECS services
- Simpler than AWS App Mesh (no Envoy proxy to manage)
- Assigns a **DNS name** to each service for internal discovery
- Provides **traffic metrics** (requests, connection counts) via CloudWatch
- Services communicate using short DNS names instead of hardcoded endpoints
- Requires ECS Service Connect configuration in service definition

---

## ECS Anywhere

- Run ECS tasks on **on-premises servers or VMs** (external instances)
- Register external servers with ECS cluster as "external" instances
- Manage on-prem containers with same ECS APIs, console, and tooling
- Requires **ECS Agent** + **SSM Agent** installed on on-prem servers
- Tasks run locally on registered servers, not in AWS
- Useful for: data residency requirements, latency-sensitive local processing, hybrid architectures

---

## ECR (Elastic Container Registry)

### Core Features

| Feature | Detail |
|---|---|
| Repository types | Private (default, IAM-controlled), Public (ECR Public / Gallery) |
| Image formats | Docker, OCI (Open Container Initiative) |
| Image scanning | Basic (CVE scan on push) or Enhanced (Amazon Inspector, continuous) |
| Encryption | At-rest with KMS (default = AES-256 managed by AWS) |
| Lifecycle policies | Auto-expire images by age or count (e.g., keep last 10 images) |
| Cross-region replication | Replicate images to other regions automatically |
| Cross-account replication | Push images to other AWS accounts |
| VPC endpoints | Access ECR privately without internet (interface endpoint) |
| Pull-through cache | Cache images from public registries (Docker Hub, Quay) in ECR |

### ECR + ECS Authentication Flow
1. ECS Task Execution Role has `ecr:GetAuthorizationToken` + `ecr:BatchGetImage` permissions
2. ECS Agent authenticates to ECR using these credentials
3. Image pulled to EC2 instance or Fargate task
4. Container started from image

> If ECS cannot pull the image from ECR, verify the **Task Execution Role** has the correct ECR permissions, NOT the Task Role.

---

## EKS (Elastic Kubernetes Service)

### EKS vs ECS

| Dimension | ECS | EKS |
|---|---|---|
| Orchestrator | AWS-native | Kubernetes (open source) |
| Learning curve | Lower | Higher (requires K8s knowledge) |
| Portability | AWS only | Any Kubernetes environment |
| Ecosystem | AWS integrations | Vast K8s ecosystem (Helm, Operators) |
| Control plane | AWS-managed (free) | AWS-managed ($0.10/hr per cluster) |
| Complexity | Lower | Higher |

### EKS Node Types

| Node Type | Description | Control |
|---|---|---|
| **Managed Node Groups** | AWS provisions and manages EC2 nodes, handles AMI updates | Semi-managed, ASG under the hood |
| **Self-managed nodes** | You provision and register EC2 instances manually | Full control |
| **Fargate profiles** | Serverless pods, no node management | Fully managed |

### EKS Fargate
- Run Kubernetes **pods** without managing EC2 nodes
- **Fargate Profile** selects which pods run on Fargate (namespace + label selectors)
- Each pod gets its own isolated compute environment
- No node-level access (no SSH, no DaemonSets on Fargate)
- Limitations: no StatefulSets with persistent volumes (EBS), no privileged containers, no DaemonSets

### EKS Cost
- Control plane: **$0.10 per hour per cluster** (~$72/month)
- Worker nodes: standard EC2 pricing (or Fargate pricing)
- ECS control plane: **free**

---

## ECS vs EKS Feature Comparison

| Feature | ECS | EKS |
|---|---|---|
| Control plane cost | Free | $0.10/hr |
| Service mesh | Service Connect / App Mesh | Istio, Linkerd, App Mesh |
| Auto scaling | ECS Service Auto Scaling + Cluster AS | Cluster Autoscaler, Karpenter, HPA, VPA |
| Secret management | Secrets Manager / SSM integration | Kubernetes Secrets / External Secrets Operator |
| Network policy | SG per task (awsvpc) | Kubernetes NetworkPolicy |
| Storage | EFS, EBS, FSx | EFS, EBS, FSx (via CSI drivers) |

---

## Exam Traps — ECS, EKS & Fargate

| Trap | Correct Answer |
|---|---|
| Task Role vs Task Execution Role | Task Role = app permissions; Task Execution Role = ECR pull + CloudWatch Logs |
| Fargate network mode | awsvpc is mandatory for Fargate — cannot use bridge or host |
| Fargate Spot usage | Batch/fault-tolerant only — not for stateful production services |
| EKS control plane cost | $0.10/hr — ECS control plane is free |
| EC2 Instance Profile | Only for EC2 launch type — not needed for Fargate |
| ECS Service Auto Scaling | Scales tasks — does not automatically scale EC2 instances (need Capacity Provider + ASG) |
| ECR image pull failure | Check Task Execution Role permissions, not Task Role |
| ECS Anywhere | Uses ECS Agent + SSM Agent on on-prem servers |
| Fargate and EBS | Fargate does not support EBS volumes — use EFS for persistent shared storage |
| awsvpc on EC2 | Each task consumes one ENI — watch ENI limits per instance type |
| EKS Fargate DaemonSets | Not supported — DaemonSets cannot run on Fargate nodes |
| Dynamic port mapping | Bridge mode (EC2 only) — awsvpc mode uses static port on unique task IP |
| ECS Service Connect | Replaces manual service discovery with built-in DNS — simpler than App Mesh |

---

## Storage for Containers

| Storage Type | ECS EC2 | ECS Fargate | EKS |
|---|---|---|---|
| EBS | Yes (attached to EC2 host, not portable) | No | Yes (via EBS CSI driver) |
| EFS | Yes | Yes | Yes (via EFS CSI driver) |
| FSx for Lustre | Yes | No | Yes |
| Bind mounts (ephemeral) | Yes | Yes (ephemeral, task-scoped) | N/A |
| Docker volumes | Yes | No | N/A |

**Fargate ephemeral storage:** 20 GB default (up to 200 GB configurable per task). Shared across containers in the same task. Not persistent — lost when task stops.

---

## Logging

- ECS/Fargate logging uses **awslogs** log driver → sends container stdout/stderr to **CloudWatch Logs**
- Configure in task definition: `logConfiguration.logDriver = "awslogs"`
- Must set: `awslogs-group`, `awslogs-region`, `awslogs-stream-prefix`
- Task Execution Role must have `logs:CreateLogStream`, `logs:PutLogEvents` permissions
- Alternatives: `fluentd`, `splunk`, `gelf`, `json-file` (EC2 only)
- FireLens: advanced log routing using Fluent Bit/Fluentd sidecar container → route logs to multiple destinations (S3, Kinesis, Datadog, Splunk)
