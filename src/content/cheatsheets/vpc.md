---
title: "VPC Cheatsheet"
domain: "secure"
order: 1
summary: "Subnets, routing, NAT, endpoints, peering, TGW, PrivateLink — VPC in one screen."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| VPCs per region | 5 (soft limit, can increase) |
| Subnets per VPC | 200 |
| IPv4 CIDR blocks per VPC | 5 (one primary + 4 secondary) |
| IPs reserved per subnet | 5 (.0 network, .1 router, .2 DNS, .3 future, .255 broadcast) |
| Usable IPs in /24 | 251 (256 - 5 reserved) |
| Usable IPs in /28 (min subnet) | 11 |
| Route tables per VPC | 200 |
| Security groups per VPC | 2500 |
| Rules per security group | 60 inbound + 60 outbound |
| SGs per ENI | 5 |
| NACLs per VPC | 200 |
| Rules per NACL | 20 inbound + 20 outbound |
| IGW per VPC | 1 |
| NAT Gateways per AZ | 5 |
| VPC peering connections per VPC | 125 |
| Elastic IPs per region | 5 |

---

## Subnet Types

| Type | Route to IGW | Route to NAT GW | Use Case |
|---|---|---|---|
| Public | Yes (0.0.0.0/0 → igw-xxx) | No | Web servers, load balancers, bastion hosts |
| Private | No | Yes (0.0.0.0/0 → nat-xxx) | App servers, databases, backend services |
| Isolated | No | No | Highly sensitive DBs, internal-only services |

A subnet is **public** only if it has a route to an IGW AND instances have public IPs assigned.

---

## Security Group vs NACL

| Feature | Security Group | NACL |
|---|---|---|
| Level | Instance (ENI) | Subnet |
| State | Stateful (return traffic auto-allowed) | Stateless (must allow inbound AND outbound explicitly) |
| Rules | Allow only — no explicit deny | Allow AND deny (processed by rule number, lowest first) |
| Default inbound | All denied | All allowed |
| Default outbound | All allowed | All allowed |
| Rule evaluation | All rules evaluated together | Rules evaluated in order — stops at first match |
| Best for | Fine-grained per-instance control | Broad subnet-level blocking (e.g., block an IP) |
| Applies to | EC2, RDS, Lambda in VPC | All resources in subnet |

---

## NAT Gateway vs NAT Instance

| Feature | NAT Gateway | NAT Instance |
|---|---|---|
| Managed by | AWS | You |
| High availability | Per-AZ; deploy one per AZ for HA | Must configure manually |
| Bandwidth | Up to 100 Gbps (auto-scales) | Limited by instance type |
| Elastic IP | Required | Required |
| Security groups | Cannot attach SGs | Can attach SGs |
| Port forwarding | Not supported | Supported |
| Bastion host | No | Yes |
| Cost | Hourly + per-GB data | EC2 instance cost |
| Source/Dest check | N/A (managed) | Must DISABLE |
| Route table target | nat-xxxxxxxx | Instance ID |

NAT must be in a **public subnet** with an EIP. Private subnet route table points to NAT.

---

## VPC Endpoints

| Feature | Gateway Endpoint | Interface Endpoint (PrivateLink) |
|---|---|---|
| Supported services | S3 and DynamoDB only | 100+ AWS services and custom services |
| Implementation | Route table entry | ENI with private IP in subnet |
| Cost | Free | Per-hour + per-GB |
| Cross-region | No | No |
| On-premises access | No | Yes (via DX or VPN) |
| Security | Endpoint policy + bucket/table policy | Security groups on ENI |
| DNS | Not needed | Private DNS resolves service hostname to private IP |

---

## Connectivity Options

| Option | Use Case | Transitive Routing | Bandwidth | Encryption |
|---|---|---|---|---|
| VPC Peering | Two VPCs, same or cross-account/region | No (must peer each pair) | Up to network limit | No (use TLS in app) |
| Transit Gateway (TGW) | Hub-and-spoke, many VPCs | Yes | 50 Gbps per attachment | No |
| Site-to-Site VPN | Corp to AWS, fast setup | Yes (via TGW) | 1.25 Gbps per tunnel | Yes (IPsec) |
| Direct Connect (DX) | Corp to AWS, high bandwidth/low latency | No (by default) | 1/10/100 Gbps | No (add MACSec) |
| DX + VPN | Encrypted Direct Connect | — | DX speeds | Yes (IPsec over DX) |
| PrivateLink | Expose service to other VPCs securely | N/A | — | Yes |
| VPN CloudHub | Multiple VPN branch sites via VGW | Yes | VPN speeds | Yes (IPsec) |

---

## Decision Criteria

| Requirement | Solution |
|---|---|
| Access S3/DynamoDB privately, no cost | Gateway Endpoint |
| Access other AWS services privately | Interface Endpoint |
| Connect two VPCs, simple | VPC Peering |
| Connect many VPCs, centralized routing | Transit Gateway |
| On-premises to AWS, fast setup | Site-to-Site VPN |
| On-premises to AWS, consistent bandwidth | Direct Connect |
| Expose your service to other accounts/VPCs | PrivateLink / VPC Endpoint Service |
| IPv6 outbound only from private instances | Egress-Only Internet Gateway |

---

## Common Patterns

**High-availability NAT:** Deploy a NAT Gateway in each AZ. Each private subnet's route table points to the NAT GW in its own AZ.

**Shared services VPC:** TGW connects spoke VPCs to a centralized shared-services VPC (AD, DNS, logging, monitoring).

**Private API access on-premises:** Interface endpoint for API Gateway + DX/VPN. Private DNS resolves to ENI IP.

**S3 access without internet:** Gateway Endpoint added to route table. Bucket policy restricts to VPC endpoint using `aws:sourceVpce` condition.

**Egress-only IGW:** IPv6 only. Allows outbound IPv6 traffic from private instances while blocking unsolicited inbound.

**Bastion host pattern:** Bastion in public subnet with SG allowing SSH from your IP only. Private instances allow SSH from bastion's SG.

---

## Exam Traps

- **Peering is NOT transitive.** A→B and B→C does NOT mean A→C. Must create A→C peering separately.
- **NAT Gateway is AZ-scoped.** One per AZ for true HA. Cross-AZ NAT works but incurs data transfer charges.
- **IGW alone is not enough.** Instance also needs a public IP (or EIP) and a route to the IGW in the route table.
- **Gateway endpoints only for S3 and DynamoDB.** Everything else requires an Interface Endpoint.
- **NACLs are stateless.** Must allow ephemeral ports (1024–65535) on outbound rules for return traffic to work.
- **Security groups can reference other SGs** (not just CIDRs) — use this for inter-tier allow rules.
- **VPC peering requires non-overlapping CIDRs** — cannot be changed after creation. Plan CIDR ranges carefully.
- **Default VPC** already has a public subnet in each AZ, an IGW, and a default route to IGW configured.
- **DNS resolution AND DNS hostnames** must both be enabled in VPC settings for private hosted zone resolution.
- **PrivateLink consumer needs Interface Endpoint; provider needs NLB.** Not the same as VPC peering.
- **Direct Connect is NOT encrypted by default.** Add IPsec VPN over DX or use MACSec for encryption.
- **TGW supports transitive routing; VPC peering does not.**
- **Security group rules allow, never deny.** To block specific traffic use NACLs.
- **5 reserved IPs per subnet** — not 2 or 3. Remember: network, router, DNS, future, broadcast.
