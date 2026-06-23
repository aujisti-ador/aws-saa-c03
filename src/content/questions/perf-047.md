---
id: "perf-047"
domain: "performant"
service: "Global Accelerator"
difficulty: "medium"
type: "single"
options:
  A: "Use Amazon CloudFront with a custom origin pointing to the ALBs in each region; CloudFront will route users to the nearest edge location."
  B: "Use AWS Global Accelerator with endpoint groups in each region pointing to the regional ALBs; Global Accelerator routes users to the optimal region over the AWS global network."
  C: "Use Route 53 latency-based routing with health checks to direct users to the nearest regional ALB."
  D: "Deploy the application in a single AWS region with enhanced networking enabled on EC2 instances to minimise latency."
answer: ["B"]
tags: ["global-accelerator", "anycast", "latency", "gaming", "tcp", "global-routing"]
---

A gaming company hosts a real-time multiplayer game with Application Load Balancers in us-east-1, eu-west-1, and ap-southeast-1. Players are distributed globally and experience high latency because traffic traverses the public internet from their ISP to the nearest AWS region. The company needs a solution that routes players to the lowest-latency regional endpoint using the AWS global backbone network rather than the public internet, and that provides static IP addresses for clients to whitelist. Which solution meets these requirements?

### Explanation

**B is correct.** AWS Global Accelerator provides two static anycast IP addresses that serve as fixed entry points globally. When a player connects, traffic enters the AWS global network at the nearest AWS edge location (AWS Point of Presence) and travels over AWS's private, congestion-controlled backbone to the optimal regional endpoint group. This eliminates multiple public internet hops and the associated latency variability. Endpoint groups in each region point to the regional ALBs, and Global Accelerator continuously health-checks endpoints to route around failures. The static anycast IPs satisfy the client whitelisting requirement.

**A is wrong** because Amazon CloudFront is a CDN optimised for caching HTTP/HTTPS content (static files, APIs). It does not route arbitrary TCP game traffic, does not provide static anycast IPs for TCP gaming connections, and is not designed for low-latency bidirectional game traffic. CloudFront also does not use the AWS backbone in the same way for dynamic game traffic.

**C is wrong** because Route 53 latency-based routing with health checks does route DNS queries to the lowest-latency region, but DNS resolution happens once at connection establishment. The actual game traffic still traverses the public internet after DNS resolution — Route 53 does not put traffic on the AWS backbone. It also does not provide static IPs (DNS changes as endpoints are added or fail).

**D is wrong** because deploying in a single region does not help global players — players far from that region still experience high latency due to geographic distance and public internet traversal. Enhanced networking improves performance within the AWS network but has no impact on internet-facing player connections.
