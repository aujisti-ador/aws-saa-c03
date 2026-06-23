---
title: "CloudFront & Route 53"
order: 0
topicTitle: "CloudFront & Route 53"
topicDomain: "performant"
topicService: "CloudFront"
topicOrder: 14
topicSummary: "CloudFront distributions, origins, cache behaviors, OAC, Route 53 routing policies, health checks, and global traffic management."
topicTags: ["cloudfront", "route53", "cdn", "edge", "routing-policies", "latency", "failover"]
---

## CloudFront & Route 53 — Comprehensive Study Notes

CloudFront is AWS's global CDN with 450+ Points of Presence (PoPs) worldwide. Route 53 is AWS's authoritative DNS service with a 100% availability SLA. These two services are frequently tested together for global traffic management, latency optimization, and failover patterns.

---

## CloudFront — Global CDN

### Core Concepts

| Concept | Details |
|---|---|
| Edge locations (PoPs) | 450+ worldwide — caches content close to users |
| Regional edge caches | Larger caches between origin and edge; reduce origin load |
| Protocols | HTTP, HTTPS, WebSocket |
| DDoS protection | Shield Standard included free — absorbs volumetric attacks |
| Shield Advanced | Optional paid — $3,000/month/org, real-time DDoS response team |
| Cache | Reduces origin load; serve from edge for cache hits |
| Origin load reduction | Cache hit = no origin request; only misses go to origin |
| HTTPS | End-to-end or edge-termination; ACM cert in us-east-1 required |

---

## CloudFront Origins

| Origin Type | Configuration | Key Notes |
|---|---|---|
| S3 bucket | OAC (Origin Access Control) | Restricts S3 access to CloudFront only; replace legacy OAI |
| S3 static website endpoint | Custom HTTP origin | Treated as HTTP endpoint; OAC does not apply |
| ALB | Custom HTTP/HTTPS origin | Must allow CloudFront IP ranges in ALB SG |
| EC2 | Custom HTTP/HTTPS origin | Must be publicly accessible or allow CloudFront IPs |
| API Gateway | Custom HTTP/HTTPS origin | Common for serverless APIs |
| Any HTTP endpoint | Custom origin | On-prem servers, third-party services |

### Origin Access Control (OAC) vs Legacy OAI

| Feature | OAC (New Standard) | OAI (Legacy — avoid) |
|---|---|---|
| S3 access control | Yes | Yes |
| Additional S3 API support | Yes (SSE-KMS, S3 Object Lambda, etc.) | Limited |
| MediaStore / MediaPackage | Yes | No |
| SigV4 signing | Yes | Uses CloudFront identity |
| AWS recommendation | Preferred | Deprecated in favor of OAC |

**OAC setup:** Create OAC in CloudFront, attach to origin, update S3 bucket policy to allow CloudFront service principal (`cloudfront.amazonaws.com`) with condition on `aws:SourceArn` matching the distribution ARN.

---

## Cache Behaviors

A distribution can have multiple cache behaviors matched by path pattern. CloudFront evaluates them in order; the **default behavior (`*`)** is always the fallback.

### Cache Behavior Settings

| Setting | Options | Impact |
|---|---|---|
| Path pattern | `/images/*`, `/api/*`, `*` | Which requests this behavior handles |
| Origin | S3, ALB, custom | Where cache misses go |
| Viewer protocol | HTTP only, HTTPS only, Redirect HTTP to HTTPS | Security |
| Allowed HTTP methods | GET/HEAD, GET/HEAD/OPTIONS, all | What methods pass to origin |
| Cache policy | Managed or custom | Controls TTL and cache key |
| Origin request policy | Managed or custom | Controls what forwards to origin |
| Response headers policy | Managed or custom | Controls headers in response |
| Compress objects | Yes/No | Gzip/Brotli compression |

### TTL Configuration

| TTL Type | Default | Notes |
|---|---|---|
| Minimum TTL | 0 seconds | Floor for cache duration |
| Default TTL | 86,400 seconds (24 hours) | Used when origin sends no Cache-Control header |
| Maximum TTL | 31,536,000 seconds (1 year) | Ceiling for cache duration |

**Cache-Control override:** If origin sends `Cache-Control: max-age=300`, CloudFront uses 300s (between min and max TTL). Origin's header takes precedence within your min/max bounds.

### What Affects the Cache Key

The cache key determines cache hit vs miss. Adding items to the cache key = more unique objects = lower hit rate = more origin requests.

| Cache Key Component | Default | When to Forward |
|---|---|---|
| URL path | Always included | Always |
| Query strings | Not forwarded | Forward only if origin needs them |
| HTTP headers | Not forwarded | Forward only specific headers (e.g., Accept-Language) |
| Cookies | Not forwarded | Forward only specific cookies |

**Cache Policy:** Controls cache key + TTL. **Origin Request Policy:** Controls what gets forwarded to origin (can forward query strings/headers/cookies without adding to cache key).

---

## CloudFront Functions vs Lambda@Edge

| Feature | CloudFront Functions | Lambda@Edge |
|---|---|---|
| Language | JavaScript (ES5) only | Node.js or Python |
| Execution points | Viewer request, Viewer response | Viewer request, Viewer response, Origin request, Origin response |
| Max execution time | < 1ms | 5s (viewer), 30s (origin) |
| Memory | 2 MB | 128 MB–10 GB |
| Network access | No | Yes |
| File system access | No | No |
| Request body access | No | Yes (up to 1 MB) |
| Cost | $0.10 per 1 million invocations | $0.60 per 1 million invocations (6x more) |
| Scale | 10 million req/sec | Thousands/sec |
| Deployment | CloudFront native | Lambda (replicated to regional edge caches) |

### Use Cases by Type

**CloudFront Functions (simple, high-scale):**
- URL normalization / rewriting
- Add/remove/modify HTTP headers
- Simple A/B testing (redirect by cookie)
- Block requests by header value
- JWT validation (simple token check)

**Lambda@Edge (complex, needs more compute):**
- Dynamic content generation
- Origin selection based on request attributes
- Image resizing/manipulation
- Authentication against external identity provider
- Access database or call external APIs
- Server-side rendering

---

## Signed URLs and Signed Cookies

Use to restrict access to premium or private content. Both require a CloudFront **key pair** (managed in CloudFront, not IAM).

| Feature | Signed URL | Signed Cookie |
|---|---|---|
| Scope | One specific file | Multiple files (entire distribution or path) |
| Best for | Individual file download | Premium content subscriptions, entire sections |
| URL appearance | Long URL with signature parameters | Clean URL; signature in cookie |
| Can include | Expiry time, IP address restriction | Expiry time, IP address restriction |
| Use when | Sharing single resource | Accessing many files without long URLs |

**Trusted key groups:** Rotate key pairs without root account involvement. Preferred over legacy trusted signers (root account keys).

---

## CloudFront Geo Restriction

| Feature | Details |
|---|---|
| Whitelist | Allow ONLY specified countries |
| Blacklist | Block specified countries |
| Database | MaxMind GeoIP database (not 100% accurate) |
| Granularity | Country level only (not city/region) |
| Use case | Content licensing restrictions, compliance |

**For fine-grained control:** Use Lambda@Edge to call a third-party geolocation service for city/region-level filtering.

---

## CloudFront Price Classes

| Price Class | Edge Locations Included | Cost |
|---|---|---|
| All | All 450+ edge locations globally | Highest |
| Price Class 200 | North America, Europe, Asia, Middle East, Africa (most regions) | Medium |
| Price Class 100 | North America and Europe only | Lowest |

Choose based on where your users are. Price Class 100 for US/EU-only audiences reduces cost significantly.

---

## CloudFront HTTPS Requirements

- **ACM certificate for CloudFront must be in `us-east-1`** — regardless of where users are or where the origin is.
- For ALB origins, ACM cert is in the same region as the ALB.
- For custom origins, cert can be from any trusted CA (ACM or third-party).
- **Viewer protocol:** Redirect HTTP to HTTPS, or HTTPS only — never allow plain HTTP for sensitive content.

---

## CloudFront Origin Groups (Failover)

| Feature | Details |
|---|---|
| Setup | One primary origin + one secondary origin |
| Trigger | HTTP error codes from primary (4xx, 5xx — you specify which codes) |
| Behavior | CloudFront retries request against secondary origin |
| Use case | Disaster recovery — primary S3 in us-east-1, secondary S3 in eu-west-1 |
| Limitation | Failover only happens on configured error codes, not timeouts by default |

---

## Route 53 — DNS Deep Dive

### Record Types

| Record | Maps | Notes |
|---|---|---|
| A | Hostname → IPv4 address | Most common |
| AAAA | Hostname → IPv6 address | IPv6 |
| CNAME | Hostname → another hostname | Cannot use at zone apex (example.com) |
| ALIAS | Hostname → AWS resource DNS name | FREE, works at zone apex, health check capable |
| NS | Name server records | Delegated from registrar |
| MX | Mail exchange | Email routing |
| TXT | Text | Verification, SPF, DKIM |
| SRV | Service location | Ports and protocols |

### ALIAS vs CNAME — Critical Distinction

| Feature | ALIAS | CNAME |
|---|---|---|
| Zone apex support | YES — can use `example.com` | NO — only `sub.example.com` |
| Cost | FREE DNS queries | Charged DNS query |
| Supported targets | ELB, CloudFront, S3 website, API Gateway, Beanstalk, Global Accelerator, VPC endpoint | Any hostname |
| Health check | Can attach Route 53 health check | Cannot attach health check directly |
| TTL | Set by Route 53 (not configurable) | Configurable |

**Key rule:** If the question mentions `example.com` (zone apex) pointing to an AWS resource, the answer is always **ALIAS record**.

---

## Route 53 Routing Policies — Master Comparison

| Policy | Purpose | Health Check | Notes |
|---|---|---|---|
| Simple | Single resource | No (health check not used for routing) | Multiple values → client picks randomly |
| Weighted | Traffic split by percentage | Yes | Weight 0 = stop traffic; all 0 = equal distribution |
| Latency | Route to lowest latency AWS region | Yes | Based on AWS network latency, not geography |
| Failover | Active-passive HA | Yes — REQUIRED on primary | Primary → secondary on health check failure |
| Geolocation | Route by user's country/continent | Yes | Must have a "Default" record for no match |
| Geoproximity | Route by geographic distance + bias | Yes | Requires Route 53 Traffic Flow; bias expands/shrinks routing area |
| Multivalue Answer | Return multiple healthy records | Yes — per record | Returns up to 8 healthy A records; NOT a load balancer |
| IP-based | Route by client IP CIDR | No | Map specific CIDRs to specific endpoints; ISP/corporate routing |

### Policy Exam Details

**Simple:**
- Can return multiple IP values in one record — client selects randomly.
- No health check routing — if health check attached, still returns record even if unhealthy.
- Use for single-resource or when no routing logic needed.

**Weighted:**
- Weight is a number 0–255. Route 53 calculates percentage proportionally.
- Weight = 0: no traffic sent to that record.
- All records weight = 0: traffic distributed equally.
- Use for: A/B testing, blue/green, canary deployments, gradual migration.

**Latency:**
- Routes to the AWS **region** with lowest measured latency for the client.
- Not necessarily geographically closest — latency measured on AWS network.
- Can fail over if health check fails.

**Failover:**
- Primary record MUST have a health check.
- Secondary can optionally have health check.
- When primary fails health check → traffic goes to secondary.
- Active-passive pattern.

**Geolocation:**
- Routes based on user's detected geographic location (country or continent).
- Must create a **Default record** — traffic with no matching geo goes to default.
- If no default and no match → no answer returned (NODATA).
- Different from Geoproximity — Geolocation uses exact geo match, not distance.

**Geoproximity:**
- Routes based on geographic distance between user and resource.
- **Bias:** positive bias expands the routing area (attract more traffic), negative bias shrinks it.
- Requires **Route 53 Traffic Flow** — visual policy editor.
- Works with AWS regions and non-AWS resources (with lat/long coordinates).

**Multivalue Answer:**
- Returns up to 8 healthy records per query (randomly selected if more than 8 exist).
- Each record can have its own health check — only healthy records returned.
- **NOT a substitute for a load balancer** — no persistence, no session, no weighted distribution.
- Client picks from returned healthy IPs.

**IP-based:**
- Define CIDR blocks → endpoint mappings.
- Route specific ISP or corporate network ranges to specific endpoints.
- Use for performance optimization or content customization by ISP.

---

## Route 53 Health Checks

### Health Check Types

| Type | What It Monitors | Notes |
|---|---|---|
| Endpoint | HTTP/HTTPS/TCP to your endpoint | Checks from 15+ AWS health checkers globally |
| Calculated | Combines 1–256 child health checks | AND/OR/NOT logic, threshold (e.g., X of Y must be healthy) |
| CloudWatch alarm | Monitors a CloudWatch alarm state | For private resources not reachable by Route 53 |

### Health Check Settings

| Parameter | Default | Notes |
|---|---|---|
| Protocol | HTTP | HTTP, HTTPS, TCP |
| Port | 80 (HTTP) / 443 (HTTPS) | Configurable |
| Path | `/` | Configurable — use `/health` |
| Interval | 30 seconds | Standard; 10 seconds available (extra cost) |
| Failure threshold | 3 | Consecutive failures to mark unhealthy |
| TTL for propagation | 10–30 seconds | Time for failover to take effect |

### Health Checks for Private Resources

Route 53 health checkers operate from the public internet. For private VPC resources:
1. Create a CloudWatch Metric + Alarm for the private resource.
2. Create a Route 53 health check that monitors the CloudWatch alarm state.
3. Route 53 health check changes based on alarm state.

---

## Route 53 Domain Registration

- Route 53 can register domains (acts as registrar).
- Integrates with hosted zones automatically.
- Can transfer existing domains to Route 53.
- Supports auto-renewal and domain lock.

---

## Route 53 + CloudFront Common Architecture Patterns

### Pattern 1: Global Static Website

```
Users → Route 53 (ALIAS to CloudFront) → CloudFront → S3 (OAC)
```
- Route 53: ALIAS record for `example.com` → CloudFront distribution DNS
- CloudFront: SSL termination, cache, edge delivery
- S3: Origin with OAC bucket policy — no public access

### Pattern 2: Multi-Region Active-Active

```
Users → Route 53 (Latency routing) → ALB in us-east-1 OR eu-west-1
                                    → ECS/EC2 in respective region
```
- Route 53 Latency policy routes to lowest-latency region
- Each region has independent stack
- Health checks on ALBs — Route 53 fails over if ALB unhealthy

### Pattern 3: Geo-Restricted Content

```
Users → CloudFront (Geo restriction — block countries) → ALB → EC2
```
- CloudFront Geo restriction blocks at edge
- WAF on CloudFront for additional Layer 7 rules
- Much more efficient than blocking at EC2/ALB level

### Pattern 4: API + Static Assets on Same Domain

```
/api/* → Cache behavior → ALB → Lambda/ECS (no cache or short TTL)
/static/* → Cache behavior → S3 (long TTL, OAC)
/* (default) → S3 index.html (SPA)
```

---

## Exam Traps — Critical Distinctions

| Trap | Correct Answer |
|---|---|
| ACM cert for CloudFront | Must be in us-east-1 — always, regardless of distribution region |
| ALIAS vs CNAME at zone apex | Zone apex (example.com) MUST use ALIAS — CNAME not allowed |
| Geolocation vs Geoproximity | Geolocation = exact country/continent match; Geoproximity = distance + adjustable bias |
| Geoproximity without Traffic Flow | Cannot use Geoproximity without Route 53 Traffic Flow (visual editor) |
| Multivalue = load balancer | FALSE — Multivalue is NOT a load balancer; no persistence, no session, just multiple IPs |
| Failover policy health check required | YES — primary MUST have health check; failover won't work without it |
| Geolocation missing default record | Returns NODATA for unmatched locations — always create a default record |
| OAI vs OAC | Use OAC — OAI is deprecated. OAC supports more S3 operations + SigV4 |
| CloudFront Functions at origin events | Cannot — CloudFront Functions only at viewer events. Lambda@Edge for origin events. |
| Simple policy + health check | Health check can be attached but does NOT remove unhealthy record from responses |
| Route 53 latency vs geolocation | Latency = network latency to AWS region (may differ from geography); Geolocation = user's country |
| CloudFront Shield Standard cost | FREE — included automatically for all CloudFront distributions |
| Signed URL vs Signed Cookie | Signed URL = one file; Signed Cookie = multiple files / entire section |
| Price Class 100 regions | North America + Europe ONLY — not Asia-Pacific |
