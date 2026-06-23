---
id: "cost-024"
domain: "cost-optimized"
service: "VPC"
difficulty: "medium"
type: "single"
options:
  A: "Deploy a NAT Gateway in each AZ so EC2 instances can reach S3 without cross-AZ traffic."
  B: "Create a VPC Gateway Endpoint for S3 and update route tables to direct S3 traffic through the endpoint."
  C: "Use S3 Transfer Acceleration to route traffic through AWS edge locations."
  D: "Move the EC2 instances to public subnets and assign Elastic IP addresses to access S3 directly."
answer: ["B"]
tags: ["vpc-endpoint", "s3", "nat-gateway", "data-transfer", "cost"]
---

A company has EC2 instances in private subnets that read and write large amounts of data to S3. They currently use a NAT Gateway, and the NAT Gateway data processing charges have become a significant monthly expense. Which change MOST reduces data transfer costs?

### Explanation

**B is correct.** A VPC Gateway Endpoint for S3 provides a private connection from your VPC to S3 without traversing the public internet or a NAT Gateway. Traffic to S3 routes through the endpoint instead of the NAT Gateway, eliminating NAT Gateway data processing charges ($0.045/GB) for all S3-bound traffic. VPC Gateway Endpoints for S3 and DynamoDB have no hourly cost and no data processing charge, making them the most cost-effective solution.

**A is wrong** — Adding NAT Gateways per AZ improves availability and eliminates cross-AZ NAT traffic charges, but it does not eliminate the NAT Gateway data processing fee itself. S3 traffic still flows through the NAT Gateway and incurs the per-GB processing charge.

**C is wrong** — S3 Transfer Acceleration routes uploads through CloudFront edge locations to speed up transfers, but it adds cost rather than reducing it. It does not reduce or eliminate NAT Gateway processing charges.

**D is wrong** — Moving instances to public subnets and using Elastic IPs eliminates the need for a NAT Gateway, which does reduce that specific cost. However, it exposes the instances directly to the internet, creating a significant security risk that violates the principle of private subnet isolation. VPC endpoints are the secure and cost-effective solution.
