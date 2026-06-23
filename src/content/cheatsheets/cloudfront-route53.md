---
title: "CloudFront & Route 53 Cheatsheet"
domain: "performant"
order: 9
summary: "CloudFront cache behaviors, OAC, Route 53 routing policies, ALIAS records — CDN/DNS quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| CloudFront distributions per account | 200 |
| CloudFront edge locations | 400+ PoPs in 90+ cities |
| CloudFront max file size | 20 GB (with multipart) |
| CloudFront default TTL | 86400 seconds (24 hours) |
| CloudFront minimum TTL | 0 seconds |
| CloudFront maximum TTL | 31536000 seconds (1 year) |
| CloudFront Functions max execution time | 1 ms |
| Lambda@Edge max execution time (viewer) | 5 seconds |
| Lambda@Edge max execution time (origin) | 30 seconds |
| Lambda@Edge memory | 128 MB (viewer) / 10 GB (origin) |
| Route 53 hosted zones per account | 500 |
| Route 53 records per hosted zone | 10,000 |
| Route 53 health checks per account | 200 |
| Route 53 TTL minimum | 0 seconds |
| ACM cert for CloudFront | Must be in us-east-1 (N. Virginia) |
| CloudFront geo restriction | By country (allowlist or blocklist) |

---

## Route 53 Routing Policies

| Policy | Health Check Support | Load Distribution | Use Case |
|---|---|---|---|
| Simple | No (returns all values) | Round-robin (client picks) | Single resource, no health checking needed |
| Weighted | Yes | By weight (0–255 per record) | A/B testing, gradual deployments, splitting traffic |
| Latency | Yes | Lowest latency region wins | Route users to lowest-latency AWS region |
| Failover | Yes (required for primary) | Active-passive | Primary/secondary DR setup |
| Geolocation | Yes | By user's country/continent/subdivision | Content localization, legal compliance |
| Geoproximity | Yes | By proximity + bias value | Fine-tune geographic routing with shift bias |
| Multivalue Answer | Yes (returns healthy records only) | Up to 8 healthy records | Simple load balancing with health checks (not a full LB) |
| IP-Based | No | By client IP CIDR | Route ISP traffic or specific IP ranges to specific resources |

**Failover:** Primary must have a health check. If primary fails, Route 53 routes to secondary automatically.
**Geoproximity bias:** Positive bias expands the region's coverage; negative bias shrinks it. Requires Route 53 Traffic Flow.
**Multivalue Answer:** Returns up to 8 healthy records. Client picks one. NOT a substitute for a load balancer.

---

## ALIAS vs CNAME

| Feature | ALIAS | CNAME |
|---|---|---|
| Works at zone apex (root domain, e.g., example.com) | Yes | No (CNAME at apex is invalid per DNS RFC) |
| Can point to | AWS resources (ELB, CloudFront, S3 website, API GW, another Route 53 record) | Any hostname (AWS or external) |
| DNS query cost | Free (no additional query charge) | Standard query charge |
| TTL | Set by Route 53; cannot set manually | Set by you |
| Health check support | Yes (for ELB, CloudFront targets) | Yes |
| AWS native | Yes (Route 53-specific feature) | Standard DNS record type |

**Always use ALIAS for AWS resource endpoints** (ELB DNS names, CloudFront distributions, S3 website endpoints) — it's free and works at zone apex.

---

## CloudFront Distributions

**Origins:** S3 bucket, S3 website endpoint, ALB, NLB, EC2, custom HTTP server, API Gateway, MediaStore, MediaPackage.

**OAC (Origin Access Control) vs OAI (Origin Access Identity):**

| Feature | OAC (recommended) | OAI (legacy) |
|---|---|---|
| Supports SSE-KMS encrypted S3 | Yes | No |
| Supports S3 Object Lambda | Yes | No |
| Signature method | SigV4 | Legacy CloudFront key |
| Supported origins | S3 and AWS Elemental | S3 only |
| Recommended | Yes (newer, use this) | No (being deprecated) |

With OAC: S3 bucket policy allows only the CloudFront distribution's OAC principal. Block public access on bucket.

---

## CloudFront Cache Behaviors

| Feature | Description |
|---|---|
| Path pattern | Matches URL path prefix (e.g., `/api/*`, `/images/*`) |
| Precedence | More specific path patterns take priority |
| Cache policy | Controls TTL, headers/cookies/query strings forwarded to origin |
| Origin request policy | Controls what is forwarded to origin (not cached) |
| Viewer protocol | HTTP only / HTTPS only / Redirect HTTP to HTTPS |
| Allowed HTTP methods | GET/HEAD; GET/HEAD/OPTIONS; all methods |
| Cache key | By default: URL only. Add headers/cookies/query strings to vary cache |

**Cache invalidation:** Create invalidation (`/*` = all objects). First 1,000 paths per month free; charged after.
**Cache-Control headers from origin** take precedence unless CloudFront TTL settings override.

---

## CloudFront Functions vs Lambda@Edge

| Feature | CloudFront Functions | Lambda@Edge |
|---|---|---|
| Execution location | CloudFront PoP (edge) | CloudFront regional edge cache |
| Max execution time | 1 millisecond | 5s (viewer); 30s (origin) |
| Runtime | JavaScript (ES5.1) | Node.js, Python |
| Memory | 2 MB | 128 MB–10 GB |
| Network access | No | Yes |
| File system access | No | No |
| Request/response body access | No | Yes (origin request/response) |
| Cost | ~1/6th of Lambda@Edge price | Standard Lambda pricing |
| Events | Viewer request, Viewer response | Viewer req/resp, Origin req/resp |
| Use case | Simple header manipulation, URL rewrites, A/B redirect | Complex logic, external API calls, body manipulation |

---

## Signed URL vs Signed Cookie

| Feature | Signed URL | Signed Cookie |
|---|---|---|
| Scope | Single object | Multiple objects (or path pattern) |
| Use case | Share a specific file (e.g., download link) | Access to a group of files (streaming service) |
| Mechanism | Query string parameters (Expires, Signature, Key-Pair-Id) | Cookies (CloudFront-Expires, CloudFront-Signature, CloudFront-Key-Pair-Id) |
| Client support | Works with all clients | Requires cookie support |
| Key type | CloudFront key pair (root account) or Trusted Key Groups | Same |

**Trusted Key Groups** (recommended): Use IAM-manageable key pairs. No root account required.

---

## CloudFront Price Classes

| Price Class | Edge Locations Included | Cost |
|---|---|---|
| All (default) | All edge locations worldwide | Highest |
| 200 | North America, Europe, Middle East, Africa, Asia, South America, Japan, Australia | Medium |
| 100 | North America and Europe only | Lowest |

Use Price Class 100 to reduce costs if your users are only in North America and Europe.

---

## CloudFront vs S3 Static Website

| Feature | CloudFront + S3 | S3 Static Website |
|---|---|---|
| HTTPS | Yes (ACM cert) | No (HTTP only) |
| Custom domain | Yes | Yes (but no HTTPS) |
| Global CDN caching | Yes | No (all requests to S3 origin) |
| Geo restriction | Yes | No |
| Signed URLs/Cookies | Yes | No |
| Cost (high traffic) | Lower (cached at edge) | Higher (S3 request costs) |
| Recommended | Yes | Dev/test only |

---

## Exam Traps

- **ACM cert for CloudFront must be in us-east-1**, regardless of where your distribution or users are.
- **ALIAS can be at zone apex** (e.g., `example.com`); CNAME cannot. A common trick question.
- **OAC replaces OAI** — use OAC for new distributions. OAI cannot sign requests for SSE-KMS encrypted buckets.
- **S3 website endpoint as CloudFront origin** — this is an HTTP endpoint; use S3 bucket (OAC) for secure HTTPS origin.
- **Geolocation ≠ Geoproximity.** Geolocation routes by user country/continent. Geoproximity adds bias to shift boundaries.
- **Multivalue Answer is NOT a load balancer** — it returns multiple records; client picks one. No health-aware routing beyond filtering unhealthy records.
- **CloudFront Functions cannot access network** — use Lambda@Edge if external API calls are needed.
- **TTL of 0** means CloudFront always goes to origin (no caching). Useful for dynamic content but defeats CDN purpose.
- **Cache invalidations are not instant** — they propagate to all edge locations (seconds to minutes).
- **Route 53 health checks for non-AWS endpoints** can check any public endpoint. Private endpoints need a CloudWatch alarm.
- **Failover routing requires a health check on the primary record** — without it, Route 53 never fails over.
- **Weighted routing with weight 0** means the record is excluded from routing (traffic = 0). All weights at 0 routes equally.
- **CloudFront cannot directly access private S3 bucket** without OAC or OAI — public S3 URLs are blocked by Block Public Access.
