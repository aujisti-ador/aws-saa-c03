---
title: "Elastic Load Balancing"
order: 0
topicTitle: "Elastic Load Balancing"
topicDomain: "resilient"
topicService: "ELB"
topicOrder: 13
topicSummary: "ALB, NLB, GWLB — choosing the right load balancer, routing rules, SSL termination, sticky sessions, and connection draining."
topicTags: ["elb", "alb", "nlb", "gwlb", "load-balancing", "target-groups", "ssl"]
---

## Elastic Load Balancing (ELB) — Comprehensive Study Notes

ELB is a managed AWS service that automatically distributes incoming traffic across multiple targets in one or more Availability Zones. It performs health checks and routes only to healthy targets. There are three modern load balancer types: ALB, NLB, and GWLB. Classic LB is legacy — never select it for new deployments on the exam.

---

## Load Balancer Types — Master Comparison Table

| Feature | ALB (Application) | NLB (Network) | GWLB (Gateway) |
|---|---|---|---|
| OSI Layer | Layer 7 | Layer 4 | Layer 3 + Layer 4 |
| Protocols | HTTP, HTTPS, WebSocket, gRPC | TCP, UDP, TLS | GENEVE (port 6081) |
| Primary Use Case | Microservices, HTTP routing, WAF | Ultra-low latency, static IPs, TCP passthrough | Inline security appliances (firewall, IDS, IPS) |
| Target Types | EC2 instance, IP address, Lambda | EC2 instance, IP address, ALB | EC2 instance, IP address |
| Static IP per AZ | No — DNS name only | Yes — one Elastic IP assignable per AZ | No |
| Elastic IP Support | No | Yes | No |
| Security Group | Yes — on LB and targets | No SG on NLB itself | No |
| SSL/TLS Termination | Yes — at ALB | Yes — TLS termination OR TCP passthrough | No |
| Source IP to Target | No — inserts X-Forwarded-For header | Yes — client IP preserved natively | Transparent |
| Cross-Zone Load Balancing | Enabled by default, FREE | Disabled by default, costs money when enabled | Disabled by default |
| WAF Integration | Yes | No | No |
| HTTP/2 | Yes | No | No |
| gRPC | Yes | No | No |
| Lambda as Target | Yes | No | No |
| PrivateLink Backend | No | Yes — NLB is the endpoint service | No |
| Protocol for Appliances | N/A | N/A | GENEVE encapsulation |
| Typical Latency | ~400ms | ~100ms (ultra-low) | Transparent passthrough |

---

## Application Load Balancer (ALB) — Deep Dive

### ALB Listener Rules

Each ALB listener (HTTP port 80 or HTTPS port 443) processes rules in **priority order**. The **default rule** is always the last fallback. You can have up to **100 rules per listener**. Up to **10 conditions per rule**, combined with AND logic.

**Rule condition types:**

| Condition | Example | Exam Notes |
|---|---|---|
| Path pattern | `/api/*`, `/images/*` | Most common — content-based routing |
| Host header | `api.example.com`, `app.example.com` | Multi-tenant, subdomain routing |
| HTTP header | `X-Custom-Header: mobile` | Custom application routing logic |
| HTTP method | `GET`, `POST`, `DELETE` | Method-based routing |
| Query string | `?version=2`, `?platform=mobile` | A/B testing, feature flags |
| Source IP CIDR | `10.0.0.0/8` | Route internal vs external clients |

**Rule actions:**

| Action | Description |
|---|---|
| Forward | Send to target group (single or weighted split across multiple TGs) |
| Redirect | HTTP → HTTPS, domain redirect, path redirect |
| Fixed response | Return static HTTP status (200/403/503) without hitting backend |
| Authenticate | OIDC provider or Amazon Cognito — validates user before forwarding |

**Weighted forward:** Split traffic across multiple target groups (e.g., 90% v1, 10% v2) for canary deployments and blue/green. No extra cost.

### ALB Target Types

| Target Type | Details | Use Cases |
|---|---|---|
| Instance (by ID) | EC2 in same VPC, traffic via instance private IP | Standard EC2 deployments |
| IP address | Private IP — same VPC, peered VPC, or on-prem via DX/VPN | Containers, cross-VPC backends, on-prem |
| Lambda function | One Lambda per target group; ALB converts HTTP → Lambda event JSON | Serverless backends |

**Lambda target specifics:** ALB serializes the HTTP request to JSON (method, headers, body, query string). Lambda must return structured JSON response (statusCode, headers, body). Supports multi-value headers.

### ALB Notable Features

- **X-Forwarded-For:** ALB terminates the connection, so targets see ALB IP as source. The real client IP is appended in the `X-Forwarded-For` header. Also adds `X-Forwarded-Port` and `X-Forwarded-Proto`.
- **Authenticate action:** Offload auth to Cognito User Pool or OIDC provider directly at load balancer level. Issues a session cookie. No application code changes needed.
- **Slow start mode:** Gradually ramp up traffic to newly registered targets instead of full traffic immediately.
- **gRPC:** ALB natively supports gRPC traffic including gRPC health checks — critical for microservice architectures.
- **ECS EC2 dynamic port mapping:** ECS registers host IP + dynamic port; ALB uses IP-type target group to reach it.
- **ECS Fargate (awsvpc):** Each task gets its own ENI + private IP. ALB registers task IPs directly.

---

## Network Load Balancer (NLB) — Deep Dive

### When to Use NLB

| Requirement | Why NLB |
|---|---|
| Client IP whitelisting (static IPs) | One Elastic IP assignable per AZ |
| Ultra-low latency | Handles millions req/sec, ~100ms |
| Source IP preservation at target | TCP passthrough — backend sees real client IP |
| Non-HTTP protocols | SMTP, FTP, custom TCP/UDP, gaming protocols |
| PrivateLink endpoint service | NLB is the required backend for VPC PrivateLink |
| End-to-end TLS (no LB decryption) | TCP passthrough mode — NLB does not decrypt |
| Layer 7 routing + static IPs | NLB with an ALB as target |

### NLB Critical Behaviors

- **No Security Group on NLB itself.** Traffic flows through without SG filtering at the LB. You must configure target SGs to allow traffic from NLB subnet CIDRs (or client CIDRs if source IP preservation is on).
- **Source IP preserved** for TCP/UDP — unlike ALB which changes source IP.
- **TLS termination:** Certificate from ACM on NLB. Decrypts and forwards as TCP.
- **TCP passthrough:** NLB forwards raw bytes — targets terminate TLS themselves. Enables end-to-end encryption.
- **Target type = ALB:** NLB → ALB pattern provides static Elastic IPs (NLB) combined with Layer 7 routing (ALB). Common pattern for IP whitelisting requirements.
- **Cross-AZ costs money** when enabled (unlike ALB which is free).

### NLB Health Checks

| Protocol | Behavior |
|---|---|
| TCP (default) | Opens TCP connection; success = successful handshake |
| HTTP | Sends HTTP request; checks status code |
| HTTPS | HTTPS request; checks status code |

Default healthy threshold: 3 consecutive successes. Default unhealthy threshold: 3 consecutive failures.

---

## Gateway Load Balancer (GWLB) — Deep Dive

### GWLB Purpose

GWLB makes it easy to deploy, scale, and manage **inline third-party network appliances** (firewalls, IDS/IPS, deep packet inspection). It operates transparently — traffic is encapsulated with **GENEVE** protocol (port 6081) and routed through appliances before continuing to its destination.

**Traffic flow pattern:**
```
Internet → IGW → GWLB Endpoint (routing table entry) → GWLB → Security Appliance fleet
→ GWLB → GWLB Endpoint → original destination (EC2/service)
```

### GWLB Key Points

- Uses **GENEVE protocol** on **port 6081** — the only LB using GENEVE.
- Appliances must register as targets and understand GENEVE encapsulation.
- GWLB distributes traffic only to **healthy appliances**.
- Appliances can be **horizontally scaled** — GWLB distributes load across them.
- Enables **transparent inspection** — packets appear unmodified to destination.
- Cross-zone: **disabled by default**.
- Use cases: Palo Alto Networks, Fortinet, Check Point, Suricata IDS/IPS.

---

## Cross-Zone Load Balancing

| Feature | ALB | NLB | GWLB |
|---|---|---|---|
| Default state | Enabled | Disabled | Disabled |
| Cost when enabled | Free | Data transfer charges apply | Data transfer charges apply |
| Effect when disabled | Traffic stays in same AZ as LB node | Traffic stays in same AZ as LB node | Traffic stays in same AZ |
| Effect when enabled | Even distribution across all AZs | Even distribution across all AZs | Even distribution across all AZs |

**Without cross-zone:** If AZ-A has 2 targets and AZ-B has 8 targets, traffic is split 50/50 between AZs. AZ-A targets get 4x the load per instance. Cross-zone fixes this imbalance.

---

## Sticky Sessions (Session Affinity)

Sticky sessions ensure the same client is always routed to the same target. Required for **stateful apps** that store session state in EC2 instance memory (e.g., PHP sessions, in-memory shopping carts).

| Feature | ALB | NLB |
|---|---|---|
| Mechanism | Cookie-based | Source IP hash |
| Cookie types (ALB) | App-based (custom name) or LB-generated (AWSALB) | N/A |
| Duration control | 1 second to 7 days | Session-based |
| Configuration | Per target group | Per target group |

### ALB Cookie Types

| Cookie Type | Name | Who Creates It | Duration |
|---|---|---|---|
| Application-based (app-generated) | Custom (configured in TG) | Application | Set by app |
| Application-based (LB-generated) | AWSALB | ALB | Configured 1s–7 days |
| Duration-based (LB-generated) | AWSALB | ALB | Configured 1s–7 days |

**Exam warning:** Sticky sessions cause **uneven load distribution** because one target can accumulate many sticky clients. Do NOT recommend sticky sessions for stateless applications.

---

## SSL/TLS Termination and SNI

### SSL at ALB

- ALB terminates HTTPS (port 443) using certificate from **ACM** or IAM.
- Backend communication can be HTTP (port 80, less overhead) or HTTPS (port 443, end-to-end encryption).
- ACM certificate must be in the **same region** as the ALB.

### SSL at NLB

- **TLS termination at NLB:** Decrypt at NLB, forward as TCP. Certificate from ACM.
- **TCP passthrough:** Forward raw encrypted bytes to targets — targets decrypt themselves. Zero additional latency from decryption at LB.

### Server Name Indication (SNI)

| Feature | Details |
|---|---|
| Purpose | Host multiple HTTPS domains on one listener / one IP |
| Supported by | ALB and NLB (not Classic LB) |
| Mechanism | Client sends hostname in TLS ClientHello; LB selects matching certificate |
| Benefit | `api.example.com` → cert A + target group A; `app.example.com` → cert B + target group B |
| Certificate storage | ACM (recommended) or IAM |

SNI eliminates the need for a separate IP address per SSL certificate. One listener handles multiple domains with different certificates and routes to different target groups.

---

## Connection Draining / Deregistration Delay

| Parameter | Value |
|---|---|
| Default | 300 seconds |
| Range | 0 to 3600 seconds |
| Behavior | LB stops sending NEW requests to deregistering target; in-flight requests allowed to complete |
| Set to 0 | Immediate deregistration — in-flight requests are dropped |
| Set high | Good for long-running requests (file uploads, slow DB queries, WebSocket) |
| Set low | Good for short-lived requests, rapid scale-in, frequent deployments |

When Auto Scaling terminates an instance, ELB begins deregistration. ASG waits for deregistration delay before terminating the EC2 instance.

---

## Health Checks — Detailed Settings

| Parameter | Default | Range | Notes |
|---|---|---|---|
| Protocol | HTTP (ALB), TCP (NLB) | HTTP/HTTPS/TCP | Match target capability |
| Path | `/` | Any path | Use `/health` for app-level check |
| Port | Traffic port | Any port | Can use separate health check port |
| Healthy threshold | 3 | 2–10 | Consecutive successes needed |
| Unhealthy threshold | 3 | 2–10 | Consecutive failures to mark unhealthy |
| Timeout | 5 seconds | 2–120 | Response must arrive within this time |
| Interval | 30 seconds | 5–300 | Time between checks |
| HTTP success codes | 200 | 200–499 | ALB — customize for your app |

**Target states:** HEALTHY, UNHEALTHY, UNUSED (not registered), INITIAL (first-time registration), DRAINING (deregistering).

**ASG grace period:** New Auto Scaling instances get a configurable warm-up period before health check failures count toward replacement. Configured in ASG settings, not on the LB.

---

## Access Logs

| Feature | Details |
|---|---|
| Destination | S3 bucket (you specify) |
| Default state | Disabled — must explicitly enable |
| Content | Source IP, timestamp, request path, response code, latency, TLS version, SSL cipher, backend IP |
| Use cases | Security forensics, debugging, compliance, SLA measurement |
| Cost | S3 storage and delivery; no additional LB charge for enabling |
| Client IP in ALB logs | Logged as X-Forwarded-For field |

---

## WAF Integration

- AWS WAF Web ACL attaches to **ALB** for Layer 7 inspection.
- WAF can block SQL injection, XSS, rate-limit IPs, use IP reputation lists, and apply AWS managed rule groups.
- WAF is **NOT available on NLB** (Layer 4 — no HTTP context to inspect).
- WAF Web ACL for **CloudFront must be in us-east-1**; for ALB it must be in the **same region as the ALB**.

---

## Scenario Decision Table

| Scenario | Answer |
|---|---|
| Route /api/* to one TG and /web/* to another | ALB — path-based routing |
| Multiple subdomains on one LB | ALB — host-based routing |
| Lambda function as backend | ALB — only LB that supports Lambda target |
| gRPC microservices | ALB — native gRPC support |
| Static IP for firewall whitelisting | NLB — Elastic IP per AZ |
| SMTP/FTP/custom TCP protocol | NLB — Layer 4 only |
| Preserve real client IP at EC2 | NLB (TCP preserves) or ALB + read X-Forwarded-For |
| End-to-end TLS, no LB decryption | NLB TCP passthrough |
| PrivateLink backend | NLB — required |
| Inline network firewall/IDS/IPS | GWLB — GENEVE encapsulation |
| Blue/green deployment traffic split | ALB — weighted forward to multiple TGs |
| Multiple SSL certs one listener | ALB or NLB with SNI |
| Block Layer 7 attacks at load balancer | ALB + WAF Web ACL |
| Rapid Auto Scaling with short requests | Deregistration delay = low (e.g., 30s) |

---

## Exam Traps — Do Not Miss

| Trap | Correct Answer |
|---|---|
| NLB has security group | FALSE — NLB has NO security group. Configure SGs on targets. |
| Cross-zone load balancing NLB | Disabled by default AND costs money when enabled |
| Cross-zone load balancing ALB | Enabled by default, always FREE |
| Source IP at EC2 behind ALB | ALB replaces source IP — read X-Forwarded-For header |
| Source IP at EC2 behind NLB | NLB preserves source IP natively |
| GWLB for what protocol | GENEVE on port 6081 |
| GWLB use case | Inline security appliances ONLY — firewall, IDS, IPS |
| ALB SSL certificate region | ACM cert in same region as ALB |
| CloudFront SSL certificate region | ACM cert must be in us-east-1 regardless of distribution region |
| Sticky sessions side effect | Uneven load distribution — one target gets disproportionate traffic |
| Lambda target on NLB | Not possible — only ALB supports Lambda targets |
| ALB with static IP requirement | NLB (with ALB as target) — ALB itself has no static IP |
| Connection draining = 0 | Immediate drop of in-flight requests |
| SNI on Classic LB | Not supported — only ALB and NLB |

---

## Key Default Values Quick Reference

| Setting | ALB | NLB | GWLB |
|---|---|---|---|
| Cross-zone load balancing | Enabled (free) | Disabled (costs $$ to enable) | Disabled (costs $$ to enable) |
| Deregistration delay | 300 seconds | 300 seconds | 300 seconds |
| Idle timeout | 60 seconds | 350 seconds (TCP) | N/A |
| HTTP/2 | Enabled | N/A | N/A |
| Access logs | Disabled | Disabled | Disabled |
| Deletion protection | Disabled | Disabled | Disabled |
| Health check healthy threshold | 3 | 3 | N/A |
| Health check unhealthy threshold | 3 | 3 | N/A |
| Health check interval | 30 seconds | 30 seconds | N/A |
