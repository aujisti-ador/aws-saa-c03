---
id: "cost-072"
domain: "cost-optimized"
service: "VPC"
difficulty: "medium"
type: "single"
options:
  A: "Interface VPC Endpoints are free and always cheaper than NAT Gateways for AWS service access"
  B: "Interface VPC Endpoints eliminate data processing charges and are always preferable to NAT Gateways"
  C: "NAT Gateways are preferable for accessing AWS services because they have no per-endpoint hourly charge"
  D: "Interface VPC Endpoints charge per AZ per hour and per GB processed; for low-volume access to AWS services, NAT Gateways may be cheaper, but for high-volume traffic, Interface Endpoints can reduce total cost"
answer: ["D"]
tags: ["interface-vpc-endpoint", "privatelink", "nat-gateway", "cost-comparison", "vpc"]
---

A team is deciding whether to use VPC Interface Endpoints (powered by AWS PrivateLink) or a NAT Gateway for private subnet EC2 instances that need to access AWS services like Systems Manager, CloudWatch Logs, and Secrets Manager. A solutions architect must accurately explain the cost trade-offs to the team. Which statement MOST accurately describes the cost comparison?

### Explanation

**D is correct.** VPC Interface Endpoints cost approximately $0.01 per AZ per hour plus $0.01 per GB of data processed. In a 3-AZ VPC, that is $0.03/hr = approximately $21.60/month in endpoint fees before any data charges. NAT Gateways cost $0.045/hr (~$32.40/month) plus $0.045/GB processed. For low-volume traffic to AWS services (small amounts of SSM/CloudWatch/Secrets Manager API calls), the fixed Interface Endpoint hourly costs can exceed the variable NAT Gateway processing charges. At high data volumes (>1 GB/month per endpoint), Interface Endpoints become cheaper than NAT Gateway processing fees while also providing improved security (traffic stays on AWS network) and eliminating internet exposure.

**A is wrong** because Interface VPC Endpoints are NOT free. They carry both hourly AZ charges and per-GB data processing fees, unlike Gateway Endpoints (S3, DynamoDB) which are free. Calling Interface Endpoints "free" is a critical factual error.

**B is wrong** because Interface Endpoints do have data processing charges ($0.01/GB). They are not free of data charges. They do eliminate NAT Gateway data processing fees (up to $0.045/GB) when traffic volumes are high enough, but "always preferable" ignores the break-even analysis and the fixed hourly cost.

**C is wrong** because the NAT Gateway hourly charge ($0.045/hr ≈ $32/month for a single AZ) is typically higher than Interface Endpoint hourly fees. For services accessed frequently at high volume, Interface Endpoints reduce total cost and improve security posture. NAT Gateways may be simpler operationally for accessing many different AWS services without deploying individual endpoints.
