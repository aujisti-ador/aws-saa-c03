---
title: "VPC Fundamentals"
order: 0
topicTitle: "Amazon VPC & Networking"
topicDomain: "secure"
topicService: "VPC"
topicOrder: 1
topicSummary: "Core networking — subnets, routing, gateways, NAT, endpoints, and connectivity patterns."
topicTags: ["vpc", "networking", "subnets", "routing", "nat", "endpoints"]
---

## What is a VPC?

A **Virtual Private Cloud (VPC)** is your own logically isolated virtual network inside AWS. Resources you launch (EC2, RDS, Lambda in a VPC, etc.) run inside a VPC and inherit its network rules.

**Hard and soft limits (know these):**

| Resource | Default Limit |
|---|---|
| VPCs per region | 5 (soft — can request increase) |
| Subnets per VPC | 200 |
| Route tables per VPC | 200 |
| IPv4 CIDR blocks per VPC | 5 (secondary CIDRs) |
| Security groups per VPC | 2500 |
| Rules per security group | 60 inbound + 60 outbound |

Every AWS account gets a **default VPC** in each region with a `172.31.0.0/16` CIDR, default subnets in each AZ, an attached IGW, and DHCP options that assign public IPs — ready to use immediately.

---

## VPC CIDR Blocks

- VPC IPv4 CIDR must be between `/16` (65,536 addresses) and `/28` (16 addresses).
- Use RFC 1918 private ranges: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`.
- You can attach up to **5 secondary IPv4 CIDRs** to a VPC (cannot overlap each other or primary).
- You can also assign an **IPv6 /56 CIDR** (AWS-allocated or BYOIP) for dual-stack operation.
- **CIDR overlap breaks VPC peering** — plan your address space before deploying.

**Sizing guide:**

| CIDR | Total IPs | Usable after 5 reserved per subnet |
|---|---|---|
| /28 | 16 | 11 |
| /24 | 256 | 251 |
| /22 | 1,024 | ~1,019 |
| /20 | 4,096 | ~4,091 |
| /16 | 65,536 | ~65,531 |

---

## Reserved IPs per Subnet (5 Always Reserved)

AWS reserves the first 4 and last 1 IP in every subnet:

| Reserved IP | Purpose |
|---|---|
| x.x.x.0 | Network address |
| x.x.x.1 | VPC router |
| x.x.x.2 | DNS resolver (VPC base + 2) |
| x.x.x.3 | Future use |
| x.x.x.255 | Broadcast (not supported, but reserved) |

**Exam trap:** A `/28` subnet has 16 IPs − 5 = **11 usable**. If a question says you need 29 hosts, a `/27` (32 − 5 = 27 usable) is NOT enough — you need `/26` (64 − 5 = 59 usable).

---

## Tenancy

| Setting | Behavior | Cost |
|---|---|---|
| Default | Shared hardware (multi-tenant) | Standard pricing |
| Dedicated | All instances on dedicated hardware | Premium (~10% surcharge) |
| Host | You control specific physical host (BYOL) | Higher, per-host billing |

- VPC-level tenancy setting is the **default** for instances launched into it.
- You can override per instance at launch.
- Cannot change VPC tenancy from `dedicated` back to `default` after creation.

---

## DNS Settings

Two VPC-level DNS attributes control hostname and resolution behavior:

| Setting | What It Does | Default in Custom VPC | Default VPC |
|---|---|---|---|
| `enableDnsSupport` | Enables DNS resolution via AWS DNS (169.254.169.253) | **true** | true |
| `enableDnsHostnames` | Assigns public DNS hostnames to instances with public IPs | **false** | true |

**Rules:**
- `enableDnsHostnames` requires `enableDnsSupport = true`.
- If both are enabled, EC2 instances get public DNS names like `ec2-1-2-3-4.compute-1.amazonaws.com`.
- Required for **VPC Interface Endpoints** to override DNS to private IPs — `enableDnsSupport` must be `true`.

---

## Subnets

A subnet is a contiguous IP range carved out of the VPC CIDR, pinned to **exactly one AZ**. Subnets cannot span AZs.

### Subnet Types

| Type | Route to IGW? | Auto-assign Public IP? | Typical Use |
|---|---|---|---|
| **Public** | Yes (`0.0.0.0/0 → IGW`) | Yes (configurable) | ALB, NAT GW, bastion hosts |
| **Private** | No | No | App servers, ECS tasks |
| **Isolated** | No | No | Databases with no outbound internet |

A subnet is "public" purely because its route table has `0.0.0.0/0 → IGW`. There is no "public subnet" flag — the route defines it.

### IPv6 Dual-Stack Subnets

- Assign a `/64` IPv6 CIDR from the VPC's `/56` block.
- Instances get both IPv4 and IPv6 addresses.
- For outbound IPv6 without inbound use **Egress-Only IGW** (not the regular IGW).

---

## Route Tables

Route tables control where traffic leaving a subnet or gateway is forwarded.

**Types:**
- **Main route table**: automatically associated with subnets not explicitly associated to a custom table. Modifying the main route table affects all unassociated subnets.
- **Custom route table**: explicitly associated with specific subnets.

**Routing rules:**
- Uses **longest-prefix match** — most specific route wins.
- Local route (`10.0.0.0/16 → local`) is always present and cannot be deleted.
- Routes evaluated in specificity order: `/32` beats `/24` beats `/0`.

**Route propagation:**
- When a **Virtual Private Gateway (VGW)** is attached, you can enable **route propagation** on a route table so VPN routes are automatically injected from BGP without manual static entries.

**Common exam scenario routes:**

| Destination | Target | Meaning |
|---|---|---|
| `10.0.0.0/16` | local | Traffic stays within the VPC |
| `0.0.0.0/0` | igw-xxx | Internet-bound traffic via IGW (public subnet) |
| `0.0.0.0/0` | nat-xxx | Internet-bound traffic via NAT GW (private subnet) |
| `10.1.0.0/16` | pcx-xxx | Traffic to peered VPC |
| `pl-xxx` | vpce-xxx | S3/DynamoDB via Gateway Endpoint |

---

## Internet Gateway (IGW)

- Horizontally scaled, redundant, managed AWS component — **no single point of failure**.
- **Exactly one IGW per VPC** — you cannot attach two IGWs.
- IGW must be **explicitly attached** to the VPC. A detached IGW does nothing.
- Performs **NAT for public IPs**: translates instance private IP → public Elastic IP on outbound traffic; reverses on inbound.

**For internet access, an instance needs ALL THREE:**
1. A public IP address (Elastic IP or auto-assigned).
2. A route `0.0.0.0/0 → IGW` in its subnet's route table.
3. A Security Group allowing inbound traffic.

**Exam trap:** Attaching an IGW is not enough — you must also update the route table.

---

## NAT Gateway

Allows private subnet instances to initiate outbound internet connections; blocks unsolicited inbound traffic.

**Key facts:**

| Attribute | Value |
|---|---|
| Deployment | In a **public subnet** |
| Elastic IP | Required — one per NAT GW |
| Managed by | AWS (no patching, no SGs) |
| Bandwidth | Up to **45 Gbps** (scales automatically) |
| AZ scope | Single AZ — deploy one per AZ for HA |
| Free tier | No — charged per hour + GB processed |
| IPv6 support | No (use Egress-Only IGW for IPv6) |
| Security Groups | Cannot be attached |

**High-availability pattern:** Deploy one NAT GW per AZ. Each private subnet routes to its AZ-local NAT GW. This avoids cross-AZ traffic charges AND eliminates the single point of failure.

```
Private Subnet A (us-east-1a) → 0.0.0.0/0 → NAT GW A (public subnet us-east-1a)
Private Subnet B (us-east-1b) → 0.0.0.0/0 → NAT GW B (public subnet us-east-1b)
```

**Exam trap:** NAT Gateway must be in a **public subnet** with an **Elastic IP**. If it's in a private subnet, it has no internet access and cannot perform NAT.

---

## NAT Instance (Legacy)

A self-managed EC2 instance acting as a NAT device. Still tested on the exam.

| Attribute | NAT Instance | NAT Gateway |
|---|---|---|
| Management | You manage (patch, reboot) | Fully managed |
| Source/Dest Check | Must disable | N/A |
| Security Groups | Can apply SGs | No SGs |
| Bandwidth | Limited by instance type | Up to 45 Gbps |
| Cost | Cheaper at low scale | Higher but hands-off |
| Bastion host | Can double as bastion | Cannot |
| HA | Must configure manually (scripts, ASG) | Built-in within AZ |

**Critical step:** You must **disable source/destination check** on the NAT instance — by default EC2 drops packets not addressed to it, but a NAT instance must forward others' traffic.

---

## Egress-Only Internet Gateway

- IPv6-only equivalent of NAT Gateway.
- Allows outbound IPv6 traffic from instances in private subnets to the internet.
- Blocks unsolicited inbound IPv6 connections.
- Free to use (no hourly charge, no data processing fee).
- Route: `::/0 → eigw-xxx` in the private subnet's route table.

---

## VPC Endpoints

Access AWS services from within a VPC without traversing the public internet.

### Gateway Endpoints

| Attribute | Value |
|---|---|
| Supported services | **S3 and DynamoDB only** |
| Cost | **Free** |
| Mechanism | Route table entry (prefix list → endpoint) |
| DNS change | No (uses route table) |
| Cross-region | No — same region only |

Add a route to the route table: `pl-xxxxxxxx (S3 prefix list) → vpce-xxx`. Traffic to S3/DynamoDB is routed through the endpoint instead of IGW/NAT GW.

### Interface Endpoints (PrivateLink)

| Attribute | Value |
|---|---|
| Supported services | Most AWS services (SSM, KMS, SQS, SNS, Secrets Manager, ECR, API GW, etc.) |
| Cost | Hourly ($0.01/hr per AZ) + data processing ($0.01/GB) |
| Mechanism | ENI with a private IP in your subnet |
| DNS override | Yes — creates private DNS names that resolve to the ENI IP |
| Security Groups | Can apply SGs to the ENI |
| Cross-region | No — same region only |

**Private DNS:** When enabled, the standard service hostname (e.g., `ssm.us-east-1.amazonaws.com`) resolves to the private ENI IP within the VPC, requiring no application changes.

**Exam trap:** `enableDnsSupport` must be `true` on the VPC for private DNS override to work.

---

## Decision Framework: When to Use What

| Need | Solution |
|---|---|
| Private subnet → internet (IPv4) | NAT Gateway |
| Private subnet → internet (IPv6) | Egress-Only IGW |
| Private → S3/DynamoDB (cheapest) | Gateway Endpoint |
| Private → any other AWS service | Interface Endpoint (PrivateLink) |
| On-prem → AWS over internet (encrypted) | Site-to-Site VPN |
| On-prem → AWS (dedicated, low latency) | Direct Connect |
| VPC-to-VPC (small number) | VPC Peering |
| VPC-to-VPC (many, transitive) | Transit Gateway |

---

## Exam Traps Summary

- NAT Gateway **must be in a public subnet** with an **Elastic IP** — not a private subnet.
- IGW must be **attached to the VPC** and **route table must point to it** — attaching alone is not enough.
- **5 reserved IPs per subnet** — account for them in sizing questions.
- VPC CIDR ranges **cannot overlap** in peered VPCs — plan ahead.
- NAT Gateway has **no security groups** — use NACLs or instance SGs to restrict traffic.
- Egress-Only IGW is for **IPv6 only** — do not confuse with NAT Gateway.
- Gateway Endpoints are **free**; Interface Endpoints cost money.
- `enableDnsHostnames` is **false by default** in custom VPCs — must enable explicitly.
- Max **5 VPCs per region** (soft limit) — can be raised by support ticket.
