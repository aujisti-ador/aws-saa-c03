---
id: "perf-082"
domain: "performant"
service: "Lambda"
difficulty: "medium"
type: "single"
options:
  A: "Lambda functions inside a VPC can access the internet directly through the VPC's Internet Gateway"
  B: "Lambda functions inside a VPC automatically get a public IP address assigned from the VPC CIDR range"
  C: "Lambda functions inside a VPC can access the internet by attaching an Elastic IP address to the Lambda execution role"
  D: "Lambda functions inside a VPC require a NAT Gateway or NAT instance in a public subnet to access the internet"
answer: ["D"]
tags: ["lambda", "vpc", "nat-gateway", "networking"]
---

A Lambda function is deployed inside a private VPC subnet to access an RDS database. The function also needs to call an external third-party REST API over the internet. After deployment, the function can connect to RDS but cannot reach the external API. What is the MOST likely cause and fix?

### Explanation

**D is correct.** When Lambda is deployed in a VPC, it runs in a private subnet and does not have a public IP address. To access the internet from a Lambda function inside a VPC, traffic must route through a NAT Gateway (or NAT instance) located in a public subnet, with the public subnet's route table pointing to an Internet Gateway. Without this NAT path, the function has no route to the internet. The fix is to add a NAT Gateway to a public subnet and update the private subnet's route table to route 0.0.0.0/0 through the NAT Gateway.

**A is wrong.** Lambda functions in a VPC are placed in private subnets and receive only private IP addresses. Even if the VPC has an Internet Gateway, private subnet resources cannot directly use it — only resources in public subnets with public IP addresses can route through an Internet Gateway.

**B is wrong.** Lambda functions inside a VPC do not receive public IP addresses from the VPC CIDR range. The VPC CIDR is a private IP range (e.g., 10.0.0.0/16). Lambda in a VPC gets a private IP only, not a public one.

**C is wrong.** Elastic IP addresses can only be attached to EC2 instances or Network Interfaces — not to Lambda functions or execution roles. There is no mechanism to assign an EIP to Lambda. Lambda functions in a VPC must use NAT for internet access.
