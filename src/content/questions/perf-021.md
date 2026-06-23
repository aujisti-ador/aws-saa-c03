---
id: "perf-021"
domain: "performant"
service: "CloudFront"
difficulty: "hard"
type: "single"
options:
  A: "Create a single CloudFront origin group with both origins; CloudFront will route to the secondary origin on any 5xx response from the primary."
  B: "Configure two cache behaviors — one with path pattern /api/* pointing to the dynamic origin and one default (*) pointing to S3 — and enable origin failover on each behavior."
  C: "Create separate cache behaviors for static and dynamic content, and configure an origin group for the dynamic origin with a failover origin to handle 5xx errors."
  D: "Use Lambda@Edge to inspect origin responses and programmatically redirect requests to an alternate origin when a 503 is detected."
answer: ["C"]
tags: ["cloudfront", "cache-behaviors", "origin-groups", "failover"]
---

A media company serves both static assets (images, CSS, JS) from Amazon S3 and dynamic API responses from an Application Load Balancer. The dynamic API endpoint occasionally returns 503 errors during deployments, and the company wants automatic failover to a secondary ALB in another Region during those errors. Static content must never route to the ALB. Which CloudFront configuration BEST achieves isolation of static/dynamic traffic AND automatic failover for dynamic content?

### Explanation

**C is correct.** CloudFront cache behaviors let you route traffic based on URL path patterns — a `/api/*` behavior routes to the ALB origin, and the default `*` behavior routes to S3. Origin groups are configured per behavior: the dynamic behavior gets an origin group with the primary ALB and a secondary ALB as the failover origin. CloudFront automatically routes to the secondary origin on 5xx (or configurable status codes) from the primary, satisfying both requirements.

**A is wrong** because a single origin group cannot serve both S3 (static) and ALB (dynamic) paths from the correct origin per path. Placing both origins in a single group means all traffic goes to the primary first, with no path-based separation, breaking the static content isolation requirement.

**B is wrong** because while two cache behaviors correctly separate static and dynamic paths, origin failover requires configuring an *origin group* — not simply enabling a toggle on a behavior. Additionally, S3 static content does not need failover to ALB, and the phrasing suggests both behaviors get failover, which is architecturally incorrect.

**D is wrong** because while Lambda@Edge can inspect responses and retry, CloudFront origin groups natively handle failover without the operational overhead, cost, or added latency of a Lambda function. Lambda@Edge failover logic would also be more fragile and harder to maintain than the built-in origin group mechanism.
