---
id: "cost-060"
domain: "cost-optimized"
service: "S3"
difficulty: "medium"
type: "single"
options:
  A: "Deploy a NAT Gateway in each Availability Zone so EC2 instances can reach S3 over the internet"
  B: "Create an S3 VPC Gateway Endpoint and update route tables in the private subnets to route S3 traffic through the endpoint"
  C: "Create an S3 VPC Interface Endpoint to route S3 traffic privately through AWS PrivateLink"
  D: "Enable S3 Transfer Acceleration to reduce the cost of data transfers from VPC to S3"
answer: ["B"]
tags: ["vpc-gateway-endpoint", "s3", "nat-gateway", "data-transfer", "cost"]
---

A company runs a data processing application on EC2 instances in private subnets. The application reads and writes approximately 50 TB of data to Amazon S3 each month. Currently, all S3 traffic routes through NAT Gateways, which charge $0.045 per GB processed. The team wants to eliminate these NAT Gateway data processing charges for S3 traffic. Which solution achieves this at the lowest cost?

### Explanation

**B is correct.** Amazon S3 VPC Gateway Endpoints are completely free — there are no hourly charges and no data processing fees. They provide private connectivity from VPC resources to S3 without traversing the public internet or requiring a NAT Gateway. By adding the endpoint and updating the private subnet route tables to direct S3 traffic (prefixed with the S3 service IP ranges) through the Gateway Endpoint, NAT Gateway data processing charges for S3 traffic are eliminated entirely. At 50 TB/month, this saves approximately $2,300/month in NAT Gateway processing fees.

**A is wrong** because this is the current (costly) architecture. NAT Gateways charge $0.045 per GB for all data processed, including S3 traffic. The question asks how to eliminate these charges, not how to maintain them.

**C is wrong** because S3 VPC Interface Endpoints use AWS PrivateLink and cost approximately $0.01 per hour per AZ plus $0.01 per GB of data processed. While they provide private connectivity, they are not free and would still incur significant data processing charges at 50 TB/month. Interface Endpoints are useful for services that require PrivateLink (like certain API endpoints) but Gateway Endpoints are the correct and free choice for S3 and DynamoDB.

**D is wrong** because S3 Transfer Acceleration is designed to speed up transfers over long geographic distances by routing through CloudFront edge locations. It costs more per GB than standard transfers and does not eliminate NAT Gateway charges — it is an additional service on top of existing connectivity, not a replacement.
