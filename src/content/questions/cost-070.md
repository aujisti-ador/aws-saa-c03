---
id: "cost-070"
domain: "cost-optimized"
service: "VPC"
difficulty: "hard"
type: "single"
options:
  A: "Use public IP addresses for all EC2 instances within the VPC to avoid cross-AZ data transfer fees"
  B: "Ensure that inter-service traffic within the same Availability Zone uses private IP addresses, and architect services to minimize cross-AZ traffic"
  C: "Deploy all application components into a single Availability Zone to eliminate cross-AZ transfer fees, accepting reduced availability"
  D: "Use AWS Transit Gateway to route all inter-VPC traffic and reduce per-GB data transfer costs"
answer: ["B"]
tags: ["data-transfer", "cross-az", "networking", "cost-optimization", "vpc"]
---

A solutions architect is reviewing the AWS bill for a multi-tier application deployed across three Availability Zones. Data transfer costs are unexpectedly high at $4,000 per month. Investigation reveals that application servers in one AZ are frequently communicating with cache nodes and database read replicas in different AZs, and some traffic is flowing over Elastic Load Balancer endpoints using public IP resolution. Which architectural change most effectively reduces data transfer costs while maintaining high availability?

### Explanation

**B is correct.** AWS data transfer pricing: traffic between instances in the same AZ using private IP addresses is free. Traffic between AZs within the same Region costs $0.01/GB each way ($0.02/GB round-trip). By designing services so that each AZ contains a complete tier (app server + cache node + read replica) and ensuring components communicate with their local AZ peers via private IP, cross-AZ traffic is minimized. Additionally, ensuring load balancers resolve to private IPs (not public IPs) avoids unnecessary public IP routing which can incur additional charges.

**A is wrong** because using public IP addresses for intra-VPC communication is incorrect and counterproductive. EC2 traffic between instances using public IP addresses, even within the same AZ, is charged as internet data transfer (out and in). Using private IP addresses ensures traffic stays within AWS's network and qualifies for the free same-AZ or lower cross-AZ rates.

**C is wrong** because concentrating all components in a single AZ eliminates cross-AZ transfer costs but creates a single point of failure. An AZ outage would take down the entire application. For production workloads, this availability compromise is unacceptable. The goal is to minimize cross-AZ traffic through good architecture, not eliminate multi-AZ deployment.

**D is wrong** because AWS Transit Gateway charges $0.05/GB for data processed plus $0.05/hour per attachment. Transit Gateway is used to connect multiple VPCs or on-premises networks — it does not reduce data transfer fees for intra-VPC inter-AZ traffic. Using Transit Gateway for traffic already within one VPC would add cost rather than reduce it.
