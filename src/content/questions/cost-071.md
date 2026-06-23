---
id: "cost-071"
domain: "cost-optimized"
service: "Direct Connect"
difficulty: "hard"
type: "single"
options:
  A: "Continue using internet-based VPN; use S3 Transfer Acceleration to improve throughput"
  B: "Establish an AWS Direct Connect connection; data transfer out over Direct Connect is significantly cheaper than internet egress at high volumes"
  C: "Use AWS Snowball Edge to physically transfer data monthly instead of network transfer"
  D: "Enable VPC endpoint services to route data transfer over the AWS backbone at no charge"
answer: ["B"]
tags: ["direct-connect", "data-transfer", "networking", "cost-optimization", "high-volume"]
---

A pharmaceutical company transfers approximately 500 TB of genomics research data from their on-premises HPC cluster to AWS S3 each month for cloud-based analysis. Currently they use a site-to-site VPN over the internet, paying approximately $0.09/GB for outbound data transfer from AWS back to on-premises (results downloads). The monthly data transfer bill for results retrieval is approximately $4,500 (50 TB of results). The company wants to significantly reduce this recurring cost. Which networking solution provides the greatest long-term data transfer cost reduction?

### Explanation

**B is correct.** AWS Direct Connect provides dedicated private network connectivity between on-premises and AWS. Data transfer out from AWS to on-premises over Direct Connect is charged at $0.02/GB (for a 1 Gbps or 10 Gbps connection in most Regions) compared to $0.09/GB over the internet — a 78% reduction. For 50 TB of monthly results data: internet cost $4,500/month vs Direct Connect $1,024/month. The Direct Connect port fee (approximately $216/month for 1 Gbps) makes the total approximately $1,240/month, still saving over $3,000/month compared to internet egress. The connection pays for itself within weeks.

**A is wrong** because site-to-site VPN traverses the internet and data transfer is still charged at internet egress rates ($0.09/GB). S3 Transfer Acceleration speeds up uploads to S3 but costs more per GB than standard transfer — it does not reduce data egress fees. Neither option addresses the high cost of 50 TB/month of outbound data.

**C is wrong** because AWS Snowball Edge is optimal for one-time or infrequent large-scale data migrations where network bandwidth is the bottleneck. For ongoing monthly transfers with a recurring cost problem, Snowball adds per-device rental fees, shipping costs, and operational overhead. A dedicated Direct Connect connection is more economical for sustained high-volume monthly transfers.

**D is wrong** because VPC Gateway Endpoints (for S3 and DynamoDB) eliminate NAT Gateway charges for traffic within AWS — they do not apply to on-premises-to-AWS or AWS-to-on-premises data transfers. There is no VPC endpoint mechanism that makes on-premises data transfer free.
