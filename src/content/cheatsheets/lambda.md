---
title: "Lambda & API Gateway Cheatsheet"
domain: "performant"
order: 11
summary: "Lambda limits, invocation types, concurrency, API Gateway types — serverless quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| Lambda max execution timeout | 15 minutes |
| Lambda max memory | 10,240 MB (10 GB) |
| Lambda min memory | 128 MB |
| Lambda default memory | 128 MB |
| Lambda /tmp storage | 512 MB (default) to 10,240 MB (10 GB) |
| Lambda deployment package (zipped) | 50 MB (direct upload) |
| Lambda deployment package (unzipped) | 250 MB |
| Lambda container image max size | 10 GB |
| Lambda environment variables max size | 4 KB |
| Lambda concurrency default per region | 1,000 |
| Lambda burst concurrency (us-east-1) | 3,000 immediately, then +500/min |
| Lambda burst concurrency (other regions) | 500–3,000 depending on region |
| Lambda@Edge viewer timeout | 5 seconds |
| Lambda@Edge origin timeout | 30 seconds |
| Lambda@Edge memory | 128 MB (viewer) / 10,240 MB (origin) |
| Lambda layers max | 5 per function |
| Lambda layer total unzipped size | 250 MB |
| API Gateway timeout | 29 seconds (max; hard limit) |
| API Gateway payload max | 10 MB |
| API Gateway WebSocket message max | 128 KB |

---

## Lambda Invocation Types

| Type | Trigger | Retry Behavior | DLQ Support | Response |
|---|---|---|---|---|
| Synchronous | API Gateway, ALB, Lambda console, SDK with `RequestResponse` | None (caller handles errors) | No | Returns response to caller |
| Asynchronous | S3 events, SNS, EventBridge, CodeCommit, SES | 2 retries (total 3 attempts) | Yes (SQS or SNS DLQ) | Immediate `202 Accepted` |
| Event Source Mapping | SQS, Kinesis, DynamoDB Streams, MSK, Kafka | Depends on source | Yes (SQS DLQ or Kinesis destination) | Batch processed |

**Async retry events:** After 3 failures, event goes to DLQ or Lambda destination (on-failure). Set `EventInvokeConfig` for destinations.
**Event Source Mapping — bisect on error:** Lambda can split a failing batch in half to identify the bad record.

---

## Lambda Concurrency Types

| Type | Description | Use Case |
|---|---|---|
| Unreserved Concurrency | Shared pool across all functions in account | Default; flexible |
| Reserved Concurrency | Hard cap for a function; guaranteed minimum | Prevent a function from consuming all account concurrency; isolate critical functions |
| Provisioned Concurrency | Pre-initialized instances (no cold start) | Latency-sensitive functions (APIs, user-facing) |

**Reserved concurrency at 0:** Throttles all invocations to the function (no execution allowed).
**Provisioned concurrency:** Keeps N instances warm. Invocations beyond N use unreserved concurrency (cold start possible).
**Account limit:** 1,000 concurrent executions per region. Reserved concurrency for one function reduces pool for others.

---

## Cold Start Mitigation

| Strategy | Approach |
|---|---|
| Provisioned Concurrency | Keep N instances pre-initialized (most effective) |
| Minimize package size | Fewer dependencies = faster initialization |
| Avoid VPC if not needed | VPC ENI creation adds latency; if needed, pre-create ENIs via RDS Proxy or VPC ENI allocation |
| Use Graviton2 (arm64) | Faster init + lower cost |
| Initialization code outside handler | Code outside the handler runs once during init; reuse connections, SDK clients |
| Keep functions warm with EventBridge | Invoke function periodically (5-10 min interval) — not reliable, use provisioned concurrency instead |

---

## Lambda — VPC Integration

When Lambda runs in a VPC:
- Lambda creates ENIs in specified subnets (Hyperplane ENI — shared, fast).
- Functions can access VPC resources (RDS, ElastiCache, private endpoints).
- Functions CANNOT access internet unless VPC has NAT Gateway.
- Lambda IAM role needs `ec2:CreateNetworkInterface`, `ec2:DescribeNetworkInterfaces`, `ec2:DeleteNetworkInterface`.
- Use RDS Proxy to prevent Lambda from exhausting DB connection limits.

---

## API Gateway Types

| Feature | REST API | HTTP API | WebSocket API |
|---|---|---|---|
| Protocol | HTTP/REST | HTTP/REST | WebSocket (persistent) |
| Cost | Higher | ~70% cheaper than REST | Per connection + messages |
| Request/response transformation | Yes (mapping templates, VTL) | No (basic transformations) | No |
| Usage plans & API keys | Yes | No | No |
| WAF integration | Yes | Yes | No |
| Caching | Yes (optional) | No | No |
| Private integration | Yes | Yes | Yes |
| Lambda, HTTP, VPC Link | Yes | Yes | Yes |
| OIDC/JWT authorization | Via Lambda authorizer | Native (simpler) | Via Lambda authorizer |
| Cognito authorizer | Yes | Yes (JWT) | No |
| AWS service integrations | Yes | Limited | Limited |
| Mock integration | Yes | No | No |
| Use case | Complex APIs, full REST features, legacy | Simple/cheap APIs, Lambda proxy | Real-time bidirectional apps (chat, gaming) |

---

## API Gateway Auth Methods

| Method | Type | Use Case |
|---|---|---|
| IAM auth (SigV4) | AWS Signature | Internal services, machine-to-machine |
| Cognito User Pool | JWT token | Mobile/web apps with Cognito |
| Lambda Authorizer (Token) | Custom JWT/OAuth | Third-party auth, custom validation |
| Lambda Authorizer (Request) | Headers/params | Multiple headers, complex auth logic |
| API Key + Usage Plan | Subscription key | Rate limiting per client, developer portals |

**Lambda Authorizer result caching:** Caches policy by token for up to 3,600 seconds (configurable). Reduces Lambda invocations.

---

## Lambda@Edge vs CloudFront Functions

| Feature | CloudFront Functions | Lambda@Edge |
|---|---|---|
| Execution location | Every CloudFront edge PoP | Regional edge cache (fewer locations) |
| Max execution time | 1 ms | 5s (viewer) / 30s (origin) |
| Runtime | JavaScript (ES5.1) only | Node.js, Python |
| Memory | 2 MB | 128 MB (viewer) / 10 GB (origin) |
| Network access | No | Yes |
| Access request body | No | Yes (origin request/response only) |
| Cost | Lower (~1/6 of Lambda@Edge) | Higher |
| Trigger events | Viewer request, viewer response | All 4 CloudFront events |
| Use case | Header manipulation, URL rewrites, simple redirects | External API calls, A/B testing with logic, body inspection |

---

## Common Lambda Patterns

**Lambda + SQS:** Event source mapping polls SQS. Lambda processes in batches. If batch fails, messages return to queue. Set DLQ on SQS for final failure.

**Lambda + Kinesis:** Event source mapping reads from shard. Lambda processes in order. On failure: retry until retention expires or send to failure destination.

**Lambda + DynamoDB Streams:** Event source mapping on stream. Process changes (audit, replication, cache invalidation).

**Lambda + S3:** Async invocation. S3 triggers Lambda on PUT/DELETE. Process images, validate files, trigger workflows.

**Lambda + API Gateway:** Sync invocation (proxy or custom integration). Return response within 29 seconds.

---

## Exam Traps

- **Lambda max timeout is 15 minutes (900 seconds)** — not 5 minutes. Use Step Functions for longer workflows.
- **API Gateway max timeout is 29 seconds** — if Lambda takes longer, API GW times out. Hard limit, no increase.
- **Lambda /tmp is 512 MB by default** but can be increased to 10 GB. Data persists across invocations in same execution environment (warm container).
- **Reserved concurrency at 0 throttles all invocations** — the function effectively stops running.
- **Async retries: 2 retries (3 total attempts).** Set up DLQ or Lambda Destinations for failed events.
- **Lambda in VPC cannot access internet without NAT Gateway** — VPC without NAT = no internet. Common exam trick.
- **Cold start with VPC** was previously slower due to ENI creation. Hyperplane ENI (2020) resolved this for most scenarios.
- **Provisioned concurrency prevents cold starts** — not reserved concurrency. Reserved concurrency only caps the limit.
- **Lambda@Edge functions must be in us-east-1** and are replicated to edge locations globally.
- **HTTP API is cheaper than REST API** but lacks caching, request transformation, usage plans.
- **Lambda layers count toward the 250 MB unzipped limit** — shared code between functions via layers.
- **Lambda environment variables are limited to 4 KB total** — use SSM Parameter Store or Secrets Manager for larger config.
- **Event Source Mapping bisect on error** — halves the batch to isolate bad records. Reduces poison pill risk in Kinesis/DynamoDB Streams.
- **S3 event notifications are async** — Lambda does not return a response to S3. Errors handled via DLQ or destination.
