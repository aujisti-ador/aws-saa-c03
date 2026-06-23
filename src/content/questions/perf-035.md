---
id: "perf-035"
domain: "performant"
service: "API Gateway"
difficulty: "medium"
type: "single"
options:
  A: "Deploy the API as an edge-optimized endpoint to serve global clients through CloudFront PoPs with lower network latency."
  B: "Deploy the API as a Regional endpoint in each target Region and use Amazon Route 53 latency-based routing to direct clients to the nearest Region."
  C: "Deploy the API as a Regional endpoint in a single Region and enable API Gateway throttling to protect the backend."
  D: "Use a private API Gateway endpoint and AWS Global Accelerator to route traffic from global clients to the single Regional endpoint."
answer: ["B"]
tags: ["api-gateway", "regional", "edge-optimized", "latency", "multi-region"]
---

A company is launching a mobile application with users across North America, Europe, and Asia-Pacific. The application calls an Amazon API Gateway REST API with time-sensitive data. Network latency from distant Regions is a primary user complaint. The team wants to deploy API infrastructure in multiple Regions to minimize round-trip time for all global users. Which approach provides the LOWEST latency for geographically distributed users?

### Explanation

**B is correct.** Deploying a Regional API Gateway endpoint in each target Region (e.g., us-east-1, eu-west-1, ap-southeast-1) places the API and backend resources physically close to users. Route 53 latency-based routing sends each client to the Region with the lowest measured latency. This is the gold standard for truly global, low-latency API deployments because requests travel the minimum geographic distance to reach compute resources, not just the CloudFront edge.

**A is wrong** because an edge-optimized endpoint routes client requests through the nearest CloudFront PoP for the initial TLS termination and TCP optimization, then routes to a single-Region API Gateway. While this reduces network jitter and improves TLS handshake speed, the API processing still occurs in one Region. For users far from that Region, API execution latency remains high.

**C is wrong** because a single-Region deployment with throttling still serves all global clients from one location. Throttling protects the backend from overload but has no effect on geographic network latency. Users in Asia-Pacific still experience high round-trip times to a US-based endpoint.

**D is wrong** because Global Accelerator routes TCP/UDP traffic to the nearest AWS edge location (anycast IP) and then uses the AWS backbone to reach the target endpoint, reducing public internet transit. However, if the endpoint is a single Regional API Gateway, all requests still terminate in that one Region. Multi-Region deployment is required to minimize compute-side latency, not just network routing.
