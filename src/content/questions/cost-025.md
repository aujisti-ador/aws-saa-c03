---
id: "cost-025"
domain: "cost-optimized"
service: "VPC"
difficulty: "hard"
type: "multi"
options:
  A: "Create a VPC Interface Endpoint for the AWS service APIs used by the application."
  B: "Move all workloads to a single AZ to eliminate cross-AZ data transfer fees."
  C: "Enable VPC Flow Logs to identify which traffic is generating the highest inter-AZ charges."
  D: "Redesign the application so that each AZ hosts a self-contained service tier that does not call services in other AZs."
  E: "Use an Application Load Balancer with cross-zone load balancing disabled."
answer: ["A", "D"]
tags: ["vpc-endpoint", "inter-az", "data-transfer", "cost", "architecture"]
---

A company's three-tier application runs across three AZs. A cost analysis reveals two major sources of unnecessary data transfer charges: (1) EC2 instances in private subnets making API calls to AWS managed services, which routes through the NAT Gateway; (2) the web tier in AZ-A routinely calling the application tier in AZ-B and AZ-C, generating inter-AZ charges. The team wants to minimize these costs without compromising availability. Select TWO actions that together address BOTH cost sources.

### Explanation

**A is correct.** VPC Interface Endpoints (powered by AWS PrivateLink) let EC2 instances in private subnets communicate directly with AWS managed service APIs (such as SQS, SNS, Secrets Manager, Kinesis, etc.) without going through the NAT Gateway. This eliminates NAT Gateway data processing charges for those API calls. Interface Endpoints have an hourly charge but are typically less expensive than NAT Gateway processing fees at high volume.

**D is correct.** Redesigning so each AZ's web tier calls only the application tier within the same AZ eliminates the inter-AZ data transfer charges (~$0.01/GB each direction) for that traffic. Using AZ-aware routing via the load balancer or service discovery ensures that traffic stays within the AZ, maintaining three-AZ availability without cross-AZ charges.

**B is wrong** — Consolidating all workloads into a single AZ eliminates inter-AZ charges but destroys multi-AZ availability—a fundamental reliability requirement. This is not an acceptable trade-off.

**C is wrong** — VPC Flow Logs help diagnose traffic patterns but do not reduce costs on their own. They are a visibility tool, not a cost-reduction mechanism.

**E is wrong** — Disabling cross-zone load balancing on an ALB reduces cross-AZ traffic from the load balancer to the targets, but it does not address the application-tier cross-AZ calls described in the scenario, nor does it eliminate NAT Gateway charges for API calls.
