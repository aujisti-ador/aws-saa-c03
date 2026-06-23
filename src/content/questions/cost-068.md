---
id: "cost-068"
domain: "cost-optimized"
service: "VPC"
difficulty: "easy"
type: "single"
options:
  A: "Replace the NAT Gateway with a NAT Instance based on a t3.nano for lower hourly cost"
  B: "Create a VPC Gateway Endpoint for DynamoDB to route DynamoDB traffic from private subnets without using the NAT Gateway"
  C: "Move the application EC2 instances to public subnets so they can access DynamoDB directly"
  D: "Enable VPC Flow Logs to identify and eliminate unnecessary DynamoDB calls"
answer: ["B"]
tags: ["vpc-gateway-endpoint", "dynamodb", "nat-gateway", "cost-optimization", "networking"]
---

A company has an application running on EC2 instances in private subnets that reads from Amazon DynamoDB at a rate of approximately 20 TB per month. All DynamoDB traffic currently routes through a NAT Gateway, which charges $0.045 per GB processed. This results in approximately $900 per month in NAT Gateway data charges just for DynamoDB traffic. The team wants to eliminate this cost. What is the MOST cost-effective solution?

### Explanation

**B is correct.** Amazon VPC Gateway Endpoints for DynamoDB (and S3) are completely free — no hourly charge and no data processing fee. They provide private, low-latency access from EC2 instances in private subnets directly to DynamoDB over the AWS network backbone without routing through the public internet or NAT Gateway. Adding the endpoint and updating route tables to send DynamoDB traffic through the Gateway Endpoint eliminates the $900/month in NAT Gateway processing charges entirely.

**A is wrong** because a NAT Instance (self-managed EC2-based NAT) still processes all DynamoDB traffic and the cost model shifts from NAT Gateway fees to EC2 instance fees plus data transfer. For 20 TB/month of DynamoDB traffic, a t3.nano NAT Instance would be severely bandwidth-constrained and would not eliminate data processing costs — it would just change their form. Gateway Endpoints are superior in both cost and simplicity.

**C is wrong** because moving EC2 instances to public subnets is a significant security anti-pattern. Public subnet instances are directly exposed to the internet, violating the principle of defense-in-depth. Security groups and NACLs alone are not equivalent to the isolation provided by private subnets and no public IP assignment.

**D is wrong** because VPC Flow Logs capture metadata about network traffic (source IP, destination IP, port, bytes) but cannot reduce data transfer costs on their own. Analyzing Flow Logs might identify unexpected traffic but does not change the routing path or eliminate NAT Gateway charges for legitimate DynamoDB traffic.
