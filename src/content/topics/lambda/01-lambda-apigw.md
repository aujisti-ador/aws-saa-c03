---
title: "Lambda & API Gateway"
order: 0
topicTitle: "Lambda & API Gateway"
topicDomain: "performant"
topicService: "Lambda"
topicOrder: 10
topicSummary: "Lambda execution model, concurrency, triggers, API Gateway types, and serverless architecture patterns."
topicTags: ["lambda", "api-gateway", "serverless", "concurrency", "triggers", "layers"]
---

## Lambda Core Limits (Memorize These)

| Parameter | Value | Exam Note |
|---|---|---|
| Max timeout | 900s (15 minutes) | Anything longer → use Batch, ECS, or Step Functions |
| Memory | 128 MB – 10,240 MB (10 GB) | CPU scales linearly with memory allocation |
| /tmp storage (default) | 512 MB | Ephemeral, not shared across invocations |
| /tmp storage (max) | 10,240 MB (10 GB) | Requires extra charge, must configure explicitly |
| Deployment package (zip) | 50 MB compressed | Exceeding → use container image |
| Deployment package (unzipped) | 250 MB | Includes all layers |
| Container image size | Up to 10 GB | Cold start on every cold start — slower |
| Concurrent executions (default) | 1,000 per region | Soft limit — can be increased via support |
| Lambda Layers per function | Up to 5 | 250 MB total unzipped across all layers |
| Environment variables | 4 KB total | Encrypted at rest with KMS |

---

## Execution Model

Lambda is **event-driven and stateless**. Each invocation gets a fresh (or reused) execution environment.

### Execution Environment Lifecycle
1. **Init phase** — download code, start runtime, run initialization code (outside handler)
2. **Invoke phase** — run handler function
3. **Shutdown phase** — environment frozen after invocation completes

> Initialization code (outside the handler) runs once per cold start — cache SDK clients, DB connections, and config here.

### Cold Start vs Warm Start

| | Cold Start | Warm Start |
|---|---|---|
| What happens | New execution environment created | Existing environment reused |
| Latency | Higher (100ms–several seconds) | Near-zero additional latency |
| When | First invocation, after scale-out, after idle | Subsequent invocations on same environment |
| JVM/.NET/C++ | Noticeably slow cold starts | |
| Python/Node.js/Ruby | Faster cold starts | |
| Container images | Always slow cold start (image pull) | |

**Solutions for cold starts:**
- **Provisioned Concurrency** — pre-warms N execution environments, eliminates cold starts, costs money even when idle
- **SnapStart for Java** — takes snapshot after init phase, restores on cold start (10x faster Java cold starts)
- Keep initialization code minimal

---

## Invocation Types

### Synchronous Invocation
- **Caller waits** for Lambda to complete and return a response
- Errors are returned directly to the caller — no automatic retries by Lambda
- **Sources:** CLI (`invoke`), SDK, API Gateway, ALB, CloudFront (Lambda@Edge), Cognito, Lex, Alexa, Kinesis Data Firehose
- Error handling is caller's responsibility

### Asynchronous Invocation
- **Fire-and-forget** — Lambda places event in internal queue, caller gets immediate 202 response
- Lambda **retries twice** automatically (3 total attempts) with delays between retries (1 min, then 2 min)
- Configure **DLQ** (SQS or SNS) or **Lambda Destinations** for unprocessed events
- **Sources:** S3 event notifications, SNS, EventBridge, CodeCommit, CodePipeline, CloudWatch Logs, SES, CloudFormation
- Idempotency is critical — same event may be processed more than once on retry

### Event Source Mapping (Lambda Polls)
- Lambda **polls** the source, retrieves records in batches, invokes function synchronously
- **Sources:** SQS, SQS FIFO, Kinesis Data Streams, DynamoDB Streams, Amazon MQ, MSK (Kafka)
- Failed batches → DLQ on the **source side** (SQS queue's DLQ, not Lambda's DLQ)
- `bisect-on-error`: split failing batch in half to isolate bad records
- `MaximumRetryAttempts` and `MaximumRecordAgeInSeconds` control retry behavior

| Source | Batch Size | Notes |
|---|---|---|
| SQS Standard | 1 – 10,000 | Lambda scales up to 1,000 concurrent executions per queue |
| SQS FIFO | 1 – 10 (per message group) | Lambda scales to number of active message group IDs |
| Kinesis | 1 – 10,000 | One Lambda invocation per shard (default); parallelization factor up to 10 |
| DynamoDB Streams | 1 – 10,000 | One Lambda per shard |

---

## Concurrency Deep Dive

**Account limit:** 1,000 concurrent executions per region (soft limit).

```
Available to a function = Account Limit - Sum of all Reserved Concurrency for other functions
```

### Reserved Concurrency
- Sets a **hard maximum** for a specific function
- **Prevents** that function from consuming all account concurrency (starving others)
- **Guarantees** that function always has that capacity available
- Setting reserved = 0 effectively **disables** the function
- No extra cost
- Unreserved pool = Account limit - all reserved concurrency allocations

### Provisioned Concurrency
- Pre-warms N execution environments **before** any invocations arrive
- **Eliminates cold starts** entirely for those N environments
- **Costs money** while provisioned, even with zero traffic (charged per provisioned environment per hour)
- Applied to a specific **version or alias** (not $LATEST)
- Can be managed with Application Auto Scaling (schedule or target tracking)

### Throttling Behavior
- When function exceeds reserved or account concurrency → `TooManyRequestsException` (429)
- Synchronous: error returned to caller
- Asynchronous: Lambda retries for up to 6 hours, then sends to DLQ/Destination
- Event Source Mapping: retries per retry configuration, then DLQ

---

## Lambda Destinations

Better than DLQ — captures the **full context**: input event, output response, and function invocation record.

| Invocation Type | On Success | On Failure |
|---|---|---|
| Asynchronous | SQS, SNS, Lambda, EventBridge | SQS, SNS, Lambda, EventBridge |
| Event Source Mapping | SQS, SNS | SQS, SNS |

> DLQ only captures failures. Destinations capture both success and failure and include more metadata.

---

## Lambda Layers

- Package shared code, libraries, or custom runtimes as a **layer** (zip archive)
- Up to **5 layers** per function
- **250 MB** total unzipped size limit (function code + all layers combined)
- Layers are **not function-specific** — shared across multiple functions
- Versioned independently from function code
- Custom runtimes (e.g., Rust, C++) delivered via layers using `bootstrap` executable
- AWS-provided managed layers for common runtimes

---

## Lambda@Edge vs CloudFront Functions

Both run code at CloudFront edge, but very different in capability and cost.

| Feature | Lambda@Edge | CloudFront Functions |
|---|---|---|
| Runtime | Node.js, Python | JavaScript (ES5.1+) |
| Trigger points | Viewer request, Origin request, Origin response, Viewer response | Viewer request, Viewer response ONLY |
| Max execution time | 5s (viewer events), 30s (origin events) | < 1 ms |
| Memory | 128 MB – 3,008 MB | 2 MB |
| Package size | 1 MB (viewer) / 50 MB (origin) | 10 KB |
| Network access | Yes (can call external APIs) | No |
| Cost | Higher | ~1/6th of Lambda@Edge cost |
| Typical use cases | Auth/authz, A/B testing, complex request modification, calling external APIs | URL rewrites/redirects, header normalization, simple A/B testing, bot filtering |

**Key rule:** Use CloudFront Functions when you need sub-millisecond execution and only need to modify viewer requests/responses. Use Lambda@Edge for anything more complex or when origin events are involved.

---

## Lambda in VPC

- By default, Lambda runs in AWS-managed VPC (has internet access)
- When you attach Lambda to **your VPC**: Lambda creates **ENIs** in each specified subnet
- Uses **Hyperplane ENI** — fast attachment, shared across functions in same subnet/SG
- **No internet access from your VPC** by default → need **NAT Gateway** in public subnet → Internet Gateway
- Use VPC when Lambda needs to access: RDS, ElastiCache, internal services, private VPC resources
- Does **not** need VPC to access DynamoDB, S3, SQS (use VPC endpoints for those if desired)

```
Lambda (private subnet) → NAT Gateway (public subnet) → Internet Gateway → Internet
Lambda (private subnet) → VPC Endpoint → AWS Service (no internet needed)
```

---

## API Gateway — Types Comparison

| Feature | REST API | HTTP API | WebSocket API |
|---|---|---|---|
| Cost | Baseline | ~70% cheaper than REST | Per message + connection minutes |
| Latency | Good | Lower | Real-time |
| Caching | Yes (per stage) | No | No |
| API Keys + Usage Plans | Yes | No | No |
| WAF integration | Yes | No | No |
| X-Ray tracing | Yes | No | No |
| JWT/OAuth 2.0 auth | Yes (via Lambda authorizer) | Yes (native) | No |
| Cognito auth | Yes | Yes | Yes |
| Private integrations | Yes | Yes | No |
| WebSocket | No | No | Yes |
| Best for | Full-featured public APIs | Simple Lambda/HTTP proxy | Real-time bidirectional apps |

---

## API Gateway Integration Types

| Type | Description | Use Case |
|---|---|---|
| **Lambda Proxy** | Full request forwarded as-is to Lambda; Lambda structures response | Most common for Lambda backends |
| **Lambda Non-Proxy (Custom)** | Transformation via mapping templates (VTL) before/after Lambda | Legacy, custom request shaping |
| **HTTP Proxy** | Forward to HTTP endpoint as-is | Simple pass-through to backend |
| **HTTP Custom** | Transform request/response via mapping templates | Custom HTTP backends |
| **Mock** | API GW responds directly without backend | Testing, CORS preflight |
| **AWS Service** | Direct integration to AWS services (SQS, DynamoDB, etc.) | Serverless without Lambda |

---

## API Gateway Key Features

### Stages and Deployments
- Changes must be **deployed** to a stage to take effect
- Stages: `dev`, `staging`, `prod` — each has own URL, settings, variables
- **Stage variables** — like environment variables for the stage (e.g., different Lambda aliases per stage)
- **Canary deployments** — route % of traffic to new deployment before full rollout

### Throttling
- **Account-level default:** 10,000 RPS with burst of 5,000 concurrent requests
- **Stage/method level:** configure per-stage or per-method throttling limits
- **Usage Plans + API Keys:** throttle and quota individual API consumers
  - Create Usage Plan → set throttle (rate + burst) + quota (requests per day/week/month)
  - Associate API Keys with Usage Plan
  - HTTP API **cannot** use API Keys or Usage Plans

### Caching (REST API only)
- Enabled per **stage**, not per method
- Cache capacity: **0.5 GB – 237 GB**
- Default TTL: **300 seconds** (range: 0–3,600 seconds)
- Cache invalidation: client sends `Cache-Control: max-age=0` header (requires `InvalidateCache` IAM policy)
- Can configure per-method cache key parameters

### Security / Authorization
- **IAM authorization** — for AWS service consumers, Sig4 signing
- **Lambda authorizer (custom authorizer)** — custom auth logic (token-based or request-based), returns IAM policy
- **Cognito User Pools** — validate JWT tokens from Cognito
- **Resource Policy** — control access at API level (IP, VPC, cross-account)

### CORS
- Must enable CORS if browser clients access API from different domain
- API GW handles preflight OPTIONS responses
- Lambda Proxy: Lambda must return CORS headers

---

## WebSocket API

- Maintains **persistent, stateful** connections
- Routes:
  - `$connect` — client establishes connection
  - `$disconnect` — client or server closes connection
  - `$default` — fallback if no route matches
  - Custom routes — route based on message content (`routeSelectionExpression`)
- Server can push messages to client using **callback URL** (`@connections` API)
- Use cases: chat apps, real-time dashboards, multiplayer games, financial tickers

---

## Key Architecture Patterns

### API Gateway + Lambda (Serverless API)
```
Client → API Gateway (REST/HTTP) → Lambda → DynamoDB/RDS Proxy
```
- Fully serverless, scales automatically
- Lambda Proxy integration most common
- Use RDS Proxy between Lambda and RDS to manage connection pooling

### Async Processing with Lambda
```
S3 Upload → S3 Event → Lambda (async) → DLQ/Destination on failure
```
- Lambda retries 2x automatically
- Use Destinations to capture success + failure with full context

### Event Source Mapping
```
SQS Queue → Lambda (polls) → Process batch
```
- Lambda scales with queue depth (up to 1,000 concurrent)
- bisect-on-error isolates bad records
- DLQ configured on the SQS queue (not Lambda)

### Serverless Website with Edge
```
User → CloudFront → CloudFront Function (header manipulation) → S3 (static)
                 → Lambda@Edge (auth check) → API Gateway → Lambda
```

---

## Exam Traps — Lambda & API Gateway

| Trap | Correct Answer |
|---|---|
| Lambda max duration | 15 minutes (900s) — not suitable for long jobs |
| SQS DLQ location | On the SQS queue, NOT on Lambda (for Event Source Mapping) |
| Provisioned Concurrency | Costs money even with no traffic (billed per hour provisioned) |
| Provisioned Concurrency target | Must apply to a version or alias, NOT to $LATEST |
| HTTP API vs REST API | HTTP API cannot use API Keys, Usage Plans, WAF, X-Ray, or caching |
| Lambda@Edge vs CloudFront Functions | Lambda@Edge for complex logic; CF Functions for <1ms viewer events only |
| Lambda in VPC internet access | Needs NAT Gateway — VPC Lambda has no default internet access |
| Container image cold start | Always a cold start (no warm container reuse) — very slow |
| Reserved concurrency = 0 | Disables the function entirely (throttles all invocations) |
| Async invocation retries | Lambda retries exactly 2 times (3 total attempts), not configurable |
| Destinations vs DLQ | Destinations capture success AND failure + full context; DLQ only failures |
| SnapStart | Java only (not Python/Node), pre-snapshots after init phase |
| Lambda Layers total limit | 250 MB unzipped total (code + all layers combined) |
| API GW cache invalidation | Client must have `execute-api:InvalidateCache` IAM permission |
| WebSocket route | $connect/$disconnect/$default are built-in; custom routes based on message body field |
| Event Source Mapping invocation | Always synchronous from Lambda's perspective (Lambda polls and invokes itself) |
| Kinesis parallelization factor | Up to 10 concurrent Lambda invocations per shard |

---

## Lambda Pricing Model

- **Request charge:** $0.20 per 1M requests (first 1M free per month)
- **Duration charge:** per GB-second (128 MB increments, per ms billing)
- **Provisioned Concurrency:** charged per GB-second provisioned regardless of invocations
- **Data transfer:** standard AWS data transfer rates

## Lambda SnapStart (Java)

- Applies to **Java 11 and Java 17** managed runtimes
- Lambda initializes the function, takes a **snapshot** of memory + disk state after init
- On cold start, Lambda **restores** from snapshot instead of re-running init
- Reduces Java cold starts by up to 10x
- Must implement `CRaC` interfaces for restore hooks if needed (e.g., refresh credentials)
- Enabled per function version (not $LATEST)
