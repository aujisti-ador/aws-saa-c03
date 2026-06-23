---
title: "VPC Connectivity & Hybrid"
order: 2
---

## VPN Site-to-Site

Establishes an **encrypted IPsec tunnel** between your on-premises network and an AWS VPC over the **public internet**.

### Components

| Component | Role | Location |
|---|---|---|
| **Virtual Private Gateway (VGW)** | AWS-side VPN endpoint — attached to VPC | AWS side |
| **Customer Gateway (CGW)** | Represents your on-premises router/firewall | On-premises (logical resource in AWS) |
| **VPN Connection** | Two IPsec tunnels linking VGW ↔ CGW | Logical connection |

### Key Facts

| Attribute | Value |
|---|---|
| Tunnels per connection | **2** (for high availability — both active/passive by default) |
| Encryption | IKEv1 / IKEv2 with AES-128/256 |
| Routing | **BGP** (dynamic) or **static routes** |
| Bandwidth per tunnel | Up to **1.25 Gbps** |
| Latency | Variable — goes over public internet |
| Setup time | **Minutes to hours** (fast to provision) |
| Cost | Per VPN connection-hour + data transfer |
| Redundancy | Two tunnels; if one fails, traffic fails over to second |

### Accelerated Site-to-Site VPN

- Uses **AWS Global Accelerator** to route VPN traffic over the AWS global backbone instead of the public internet.
- Improves performance for geographically distant sites.
- Requires a **Transit Gateway** (not VGW).

### Route Propagation

- With BGP, enable **route propagation** on route tables so VPN-learned routes are automatically added.
- Without BGP (static), manually add routes pointing `0.0.0.0/0` or specific CIDRs to the VGW.

---

## AWS Direct Connect (DX)

A **dedicated private network connection** from your data center to an AWS Direct Connect location (colocation facility).

### Connection Types

| Type | Bandwidth Options | Notes |
|---|---|---|
| **Dedicated Connection** | 1 Gbps, 10 Gbps, 100 Gbps | Physical port at DX location — requested directly with AWS |
| **Hosted Connection** | 50 Mbps to 10 Gbps | Provisioned through an AWS Direct Connect Partner |

### Virtual Interfaces (VIFs)

| VIF Type | Connects To | Use Case |
|---|---|---|
| **Private VIF** | VPC (via VGW) | Access resources inside a VPC |
| **Public VIF** | AWS public services | S3, DynamoDB, public endpoints — NOT via VPC |
| **Transit VIF** | Transit Gateway | Access multiple VPCs via TGW |

### Key Facts

| Attribute | Value |
|---|---|
| Encryption | **NOT encrypted by default** — traffic is private but unencrypted |
| Add encryption | Run an IPsec VPN over the DX connection |
| Latency | Consistent, low — dedicated physical path |
| Bandwidth | 1G / 10G / 100G (dedicated) |
| Availability SLA | 99.9% (standard), 99.99% (using redundant connections at separate locations) |
| Setup time | **Days to weeks** (physical provisioning required) |
| Failover option | Use Site-to-Site VPN as backup when DX is down |

### Direct Connect Gateway (DX Gateway)

- A **global** resource — not region-specific.
- Associates a single DX connection with **multiple VPCs in different AWS regions** (or same region).
- Enables you to avoid provisioning separate DX connections per region.
- **Cannot route traffic between the VPCs** connected to it — each VPC can reach the on-premises network but not each other through the DX Gateway.

```
On-Premises DX → DX Gateway → VPC A (us-east-1)
                             → VPC B (eu-west-1)
                             → VPC C (ap-southeast-1)
```

**Exam trap:** DX Gateway allows one on-premises network to reach multiple VPCs, but VPC A cannot reach VPC B through the DX Gateway. For VPC-to-VPC routing, use Transit Gateway.

---

## AWS Managed VPN vs Direct Connect Comparison

| Attribute | Site-to-Site VPN | Direct Connect |
|---|---|---|
| Connection type | IPsec over public internet | Dedicated private fiber |
| Encryption | Yes (IPsec built-in) | No (must add VPN separately) |
| Bandwidth | Up to 1.25 Gbps per tunnel | 1, 10, or 100 Gbps |
| Latency | Variable (internet dependent) | Consistent and low |
| Setup time | Minutes to hours | Days to weeks |
| Availability SLA | 99.95% | 99.9% (or 99.99% with redundancy) |
| Cost | Lower (connection-hour + data) | Higher (port fee + data) |
| Failover | Second tunnel auto-failover | Need redundant connection |
| Best for | Quick setup, encrypted, lower cost | High bandwidth, consistent latency, compliance |

**Exam tip:** Use VPN for fast, encrypted setup. Use DX for consistent throughput and low latency. Use VPN over DX for both dedicated bandwidth AND encryption.

---

## Transit Gateway (TGW)

A **regional, hub-and-spoke** transit hub that connects VPCs, VPNs, and Direct Connect attachments — solving the non-transitivity limitation of VPC Peering.

### Key Facts

| Attribute | Value |
|---|---|
| Attachment types | VPC, VPN, Direct Connect (Transit VIF), TGW Peering |
| Max VPC attachments | **5,000** per TGW |
| Route tables | Multiple TGW route tables for traffic isolation |
| Inter-region | Yes — TGW peering between regions |
| Multicast | Supported |
| ECMP | Equal-cost multi-path for VPN attachments (aggregate bandwidth) |
| Scope | Regional resource |

### How It Replaces VPC Peering Meshes

Without TGW, 10 VPCs in full mesh = 45 peering connections. With TGW, each VPC has 1 attachment — total 10 attachments. Routing is transitive through the TGW.

### Route Table Isolation

TGW supports multiple route tables to segment traffic:

```
Route Table A (Production): accepts VPC-Prod, VPC-Shared attachments
Route Table B (Dev):        accepts VPC-Dev attachments (cannot reach Prod)
```

This is a common exam pattern for **network segmentation** without separate VPCs.

### VPN and Direct Connect with TGW

- Attach a **VPN connection** to TGW — all connected VPCs can then reach on-premises over the VPN (no separate VGW per VPC).
- Attach a **Direct Connect Gateway** via a **Transit VIF** — on-premises reaches all TGW-attached VPCs through a single DX.
- **ECMP** on TGW VPN attachments lets you aggregate bandwidth across multiple VPN tunnels (up to 50 Gbps aggregate).

---

## AWS PrivateLink

Exposes a service in one VPC to consumers in other VPCs or AWS accounts **without VPC peering, IGW, or NAT gateway**.

### How It Works

```
Service Provider VPC:
  - Service runs behind an NLB
  - Creates a VPC Endpoint Service

Consumer VPC:
  - Creates an Interface Endpoint pointing to the service
  - Traffic flows via private IPs through AWS backbone
```

### Key Facts

| Attribute | Value |
|---|---|
| Mechanism | NLB in provider + Interface Endpoint (ENI) in consumer |
| Network overlap | Allowed — CIDRs can overlap (no routing between VPCs) |
| Source IP seen by service | **NLB IP** (not consumer's IP) |
| Cross-account | Yes |
| Cross-region | No (same region only) |
| DNS | Endpoint creates private DNS names for consumers |

### PrivateLink vs VPC Peering vs TGW

| Attribute | VPC Peering | Transit Gateway | PrivateLink |
|---|---|---|---|
| Transitivity | No | Yes | N/A (service model) |
| CIDR overlap allowed | No | No | **Yes** |
| Use case | VPC-to-VPC full access | Hub-and-spoke, transitive | Expose specific service/API |
| Cost | Free (data transfer charges) | Per attachment + data | Per endpoint + data |
| Max scale | Limited (complex mesh) | 5,000 VPCs | Thousands of consumers |
| Route table changes | Yes (both sides) | Yes | No (DNS-based) |

---

## Full Connectivity Decision Tree

```
Need encrypted tunnel to on-premises?
  → Site-to-Site VPN (fast setup) OR VPN over Direct Connect (dedicated + encrypted)

Need consistent low-latency high-bandwidth to on-premises?
  → Direct Connect (add VPN layer for encryption if required)

Need to reach multiple VPCs from one DX?
  → Direct Connect Gateway

Need VPC A to talk to VPC B (small number)?
  → VPC Peering

Need many VPCs to communicate transitively?
  → Transit Gateway

Need to expose a specific service to other accounts without full VPC access?
  → PrivateLink (Interface Endpoint Service)

Need private access to S3 or DynamoDB from VPC?
  → Gateway Endpoint (free)

Need private access to other AWS services from VPC?
  → Interface Endpoint (PrivateLink)
```

---

## Exam Traps Summary

- **Direct Connect is NOT encrypted** — traffic is private (dedicated wire) but not encrypted. Add an IPsec VPN over DX to encrypt.
- **DX Gateway cannot route VPC-to-VPC** — it enables on-premises → multiple VPCs, not VPC ↔ VPC. Use TGW for that.
- **VPC Peering is non-transitive** — A↔B and B↔C does not give A access to C.
- **TGW is required for transitive routing** — and it must have route tables configured to allow the traffic paths.
- **PrivateLink allows overlapping CIDRs** — this is a key differentiator when peering is impossible due to CIDR conflicts.
- **Transit VIF is required** for Direct Connect → Transit Gateway (a Private VIF connects to a VGW, not TGW).
- **VPN over DX setup**: Private VIF → VGW or TGW, then configure the IPsec VPN tunnel on top of this path.
- **Two tunnels in Site-to-Site VPN** — both connect to the same VGW but via different endpoints for redundancy; only one is active at a time (active/passive) unless you use TGW + ECMP.
- The **Customer Gateway** is an AWS resource representing your on-premises device — you specify the device's public IP or BGP ASN when creating it.
- **DX setup time: days to weeks** — not suitable for urgent connectivity requirements. Use VPN for fast setup with DX as eventual replacement.
