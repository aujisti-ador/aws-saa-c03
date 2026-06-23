---
id: "cost-046"
domain: "cost-optimized"
service: "ELB"
difficulty: "hard"
type: "single"
options:
  A: "Deploy one ALB per microservice to isolate routing rules and minimize cross-service traffic; this also reduces ALB cost"
  B: "Use a single ALB with path-based routing rules to serve multiple microservices, minimizing the number of load balancers"
  C: "Use Classic Load Balancers instead of ALBs for microservices because Classic LBs are billed per hour rather than by LCU"
  D: "Use a Network Load Balancer instead of an ALB to reduce costs, because NLBs have lower per-LCU pricing for HTTP traffic"
answer: ["B"]
tags: ["elb", "alb", "cost-optimization", "path-based-routing", "microservices"]
---

A company is redesigning its application architecture into microservices. A solutions architect is evaluating how many load balancers to deploy. The current design proposes one Application Load Balancer (ALB) per microservice (12 microservices = 12 ALBs). The team wants to reduce infrastructure costs while maintaining routing isolation between services. Which approach reduces ALB costs without sacrificing routing capability?

### Explanation

**B is correct.** A single Application Load Balancer supports up to thousands of listener rules for path-based and host-based routing. By consolidating all 12 microservices behind one ALB with distinct path-based routing rules (e.g., /service-a/*, /service-b/*), the company pays for one ALB hourly charge plus LCUs consumed, rather than 12 separate ALB hourly charges. ALBs natively support this multi-service routing pattern and it is the standard approach for microservices architectures.

**A is wrong** because deploying one ALB per microservice maximizes cost — 12 ALBs incur 12 separate hourly charges plus individual LCU costs. This approach also creates unnecessary operational complexity. Path-based routing on a single ALB achieves equivalent isolation with far lower cost.

**C is wrong** because Classic Load Balancers are legacy and do not support the advanced routing features (path-based routing, host-based routing, Lambda targets) that microservices architectures require. Classic LBs cannot route to multiple backend services based on URL path. Using Classic LBs would force the one-LB-per-service pattern, not reduce it. Additionally, Classic LBs are being phased out in favor of ALB/NLB.

**D is wrong** because Network Load Balancers operate at Layer 4 (TCP/UDP) and have no ability to perform HTTP content-based routing. NLB cannot route requests based on URL path or HTTP headers. Switching from ALB to NLB for microservices routing is not functionally possible — it would eliminate the routing capability entirely, forcing separate LBs per service and increasing cost rather than reducing it.
