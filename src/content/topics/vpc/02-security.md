---
title: "VPC Security Controls"
order: 1
---

## Security Groups

Security groups act as a **stateful virtual firewall at the ENI (instance) level**. Each EC2 instance must have at least one security group; multiple SGs can be associated with a single ENI.

### Key Characteristics

| Attribute | Value |
|---|---|
| Level | Instance / ENI |
| Statefulness | **Stateful** — return traffic automatically allowed |
| Rule types | **Allow only** — no explicit deny rules |
| Default behavior | All inbound blocked; all outbound allowed |
| Rule evaluation | All rules evaluated together; most permissive allow wins |
| Max rules per SG | 60 inbound + 60 outbound (default) |
| Max SGs per ENI | 5 (default, soft limit) |
| Max SGs per VPC | 2,500 |

### Allow Rule Sources/Destinations

- **CIDR block**: `10.0.1.0/24`, `0.0.0.0/0` (all IPv4), `::/0` (all IPv6)
- **Security Group ID**: reference another SG — traffic from any instance in that SG is permitted. Does not require CIDR changes when IPs change.
- **Prefix List ID**: reference managed prefix list (e.g., for CloudFront or your own IP range collections).
- **Self-referencing**: allow `sg-xxx → sg-xxx` to permit intra-cluster traffic.

### Three-Tier Reference Pattern (Exam Favorite)

```
ALB Security Group:   Inbound: TCP 443 from 0.0.0.0/0
App Security Group:   Inbound: TCP 8080 from ALB-SG-ID   ← SG reference, not CIDR
DB Security Group:    Inbound: TCP 3306 from App-SG-ID   ← SG reference, not CIDR
```

Referencing by SG ID is more secure and resilient than CIDR because it automatically tracks all instances in that group regardless of IP changes.

### Default Security Group Behavior

- A new default SG: **allows all inbound from itself** (same SG), **allows all outbound**.
- A newly created custom SG: **blocks all inbound**, **allows all outbound**.

### What Security Groups Cannot Do

- They cannot **explicitly deny** traffic — to deny, you need a NACL.
- They cannot block traffic **from inside the same SG** unless you remove the self-referencing rule.

---

## Network ACLs (NACLs)

NACLs are **stateless packet filters at the subnet boundary**. They apply to all traffic entering or leaving the subnet.

### Key Characteristics

| Attribute | Value |
|---|---|
| Level | Subnet |
| Statefulness | **Stateless** — must explicitly allow both directions |
| Rule types | **Allow AND Deny** |
| Rule evaluation | **Ordered by rule number** — lowest number evaluated first; first match wins |
| Default NACL | Allows ALL inbound and outbound (rule 100: allow all) |
| Custom NACL | Denies ALL traffic until you add rules (implicit `*` deny at end) |
| Max rules | 20 inbound + 20 outbound (default; up to 40 each) |

### Rule Numbering Convention

Rules are numbered 1–32766. AWS recommends using increments of 100 (100, 200, 300…) to allow inserting rules later. The implicit deny rule is always `*` (no number) — it cannot be modified or deleted.

**Example — allow HTTPS, block known bad range:**

```
Rule 100: DENY  TCP  203.0.113.0/24  443  ← Block specific attacker range first
Rule 200: ALLOW TCP  0.0.0.0/0       443  ← Allow everyone else
Rule *:   DENY  ALL  0.0.0.0/0       all  ← Implicit deny (always last)
```

### Ephemeral Ports — Critical Exam Topic

Because NACLs are stateless, when a client initiates a TCP connection to a server:
- **Inbound rule**: allow the destination port (e.g., 443).
- **Outbound rule**: allow the **ephemeral port range** so the response can leave.

**Ephemeral port ranges:**

| OS | Range |
|---|---|
| Linux (kernel 3.2+) | 32768–60999 |
| Windows | 49152–65535 |
| NAT Gateway | 1024–65535 |
| AWS recommendation (all clients) | **1024–65535** |

**Exam trap:** Forgetting to allow outbound TCP `1024–65535` in the NACL causes responses to be blocked even though the SG is correct — because SGs are stateful but NACLs are not.

---

## Security Group vs NACL Comparison

| Feature | Security Group | NACL |
|---|---|---|
| Operates at | Instance / ENI level | Subnet level |
| Statefulness | **Stateful** | **Stateless** |
| Rule types | Allow only | Allow + Deny |
| Rule evaluation | All rules (most permissive allow wins) | Ordered lowest number first |
| Default (new) | Block inbound, allow outbound | Allow all (default NACL) / Block all (custom NACL) |
| Scope | Applies only to attached instances | Applies to all instances in subnet |
| Explicit deny | Cannot create | Can create |
| Applies to return traffic | Automatically allowed | Must explicitly allow both directions |
| Ideal for | Fine-grained per-instance control | Subnet-wide IP blocking / deny rules |

**When to use which:**
- Use **Security Groups** as your primary control — stateful, easy to manage, SG-reference pattern.
- Use **NACLs** when you need to **explicitly deny** specific IPs (e.g., block a DDoS source IP range) — SGs cannot do this.
- Layer both for defense-in-depth.

---

## VPC Flow Logs

Flow Logs capture **IP-level metadata** (not packet payload/content) for traffic flowing through your VPC, subnets, or specific ENIs.

### Capture Levels

| Level | Scope |
|---|---|
| VPC | All ENIs in the VPC |
| Subnet | All ENIs in the subnet |
| ENI | Specific network interface |

### Destinations

- **CloudWatch Logs** — for real-time alerting and metric filters.
- **S3** — for long-term storage, Athena queries, cost-effective archival.
- **Kinesis Data Firehose** — for near-real-time delivery to S3, Redshift, Splunk.

### Default Flow Log Fields

```
version account-id interface-id srcaddr dstaddr srcport dstport protocol
packets bytes start end action log-status
```

Key fields for the exam:
- `srcaddr` / `dstaddr`: source and destination IP
- `srcport` / `dstport`: ports
- `protocol`: 6 = TCP, 17 = UDP, 1 = ICMP
- `action`: `ACCEPT` or `REJECT`
- `log-status`: `OK`, `NODATA`, `SKIPDATA`

### What Flow Logs Do NOT Capture

- Traffic to/from `169.254.169.254` (instance metadata)
- Traffic to/from `169.254.169.123` (Amazon Time Sync)
- DHCP traffic
- DNS traffic to the VPC DNS resolver (Route 53 resolver)
- Traffic to the default VPC router

### Custom Fields (v3+)

Additional fields available: `vpc-id`, `subnet-id`, `instance-id`, `tcp-flags`, `traffic-path`, `pkt-srcaddr`, `pkt-dstaddr`.

**Exam tip:** Flow logs show **ACCEPT/REJECT per packet** — useful for debugging whether SGs or NACLs are blocking traffic. If you see `REJECT` for outbound traffic on ephemeral ports, your NACL outbound rules are missing the `1024-65535` range.

---

## VPC Peering

Connects two VPCs so they can communicate using **private IP addresses** over the AWS backbone (no internet traversal).

### Key Rules

- **Non-transitive**: A↔B and B↔C does NOT let A reach C through B. Must create explicit A↔C peering.
- **No overlapping CIDRs**: If `10.0.0.0/16` exists in both VPCs, peering is impossible.
- Works **intra-region** and **inter-region** (VPC peering supports cross-region).
- Works **intra-account** and **inter-account**.
- After peering is created and accepted, you must add **route table entries on BOTH sides**.
- Security groups in one peered VPC can **reference SG IDs** in the other VPC (intra-region only).

### Route Table Requirement

```
VPC A route table: 10.1.0.0/16 → pcx-abc123   ← Add in VPC A
VPC B route table: 10.0.0.0/16 → pcx-abc123   ← Add in VPC B
```

**Exam trap:** Creating the peering connection alone is not sufficient — routes must be added on both sides, or traffic will not flow.

---

## AWS Network Firewall

A fully managed, stateful **Layer 7 network firewall** service for VPCs.

### Features

| Feature | Detail |
|---|---|
| Inspection | Stateful Layer 3–7 deep packet inspection |
| IDS/IPS | Intrusion detection and prevention |
| Protocol filtering | HTTP/HTTPS URL filtering, TLS inspection |
| Rule types | Stateless rules, stateful rules, Suricata-compatible rules |
| Deployment | Deployed into a dedicated firewall subnet per AZ |
| Centralization | Can centralize via Transit Gateway in a shared inspection VPC |

### Architecture Pattern

Traffic flows through the firewall subnet before reaching the internet or other VPCs:
```
Private Subnet → TGW → Inspection VPC (Network Firewall) → IGW → Internet
```

Network Firewall is the choice when you need:
- URL/domain-based filtering beyond what Security Groups/NACLs provide
- Intrusion prevention signatures
- Centralized east-west inspection across multiple VPCs

---

## Traffic Mirroring

Copies network traffic from an ENI to a monitoring appliance or NLB target without impacting the source.

| Attribute | Detail |
|---|---|
| Source | Any ENI in a VPC |
| Target | Another ENI or NLB |
| Filters | By protocol, port range, direction |
| Use case | IDS/IPS, network forensics, packet capture, threat detection |
| Overhead | Mirror traffic adds load on the network — filter carefully |

Traffic mirroring captures the **actual packet payload** (unlike Flow Logs which only capture metadata). Used when you need full packet analysis.

---

## Exam Traps Summary

- **NACLs are stateless** — always allow both inbound AND outbound, including ephemeral ports `1024-65535` for responses.
- **Security Groups cannot deny** — to block a specific IP, you must use a NACL deny rule.
- **VPC Peering is non-transitive** — three VPCs need three separate peering connections for full mesh.
- **Peering requires route table entries on both sides** — accepting the peering request alone is not enough.
- **Flow Logs capture metadata, not payload** — use Traffic Mirroring for full packet inspection.
- **Custom NACL blocks everything** until you add rules — new custom NACLs have an implicit `*` deny all.
- **Default NACL allows everything** — it has `ALLOW all` rules by default (unlike custom NACLs).
- **SG rule evaluation**: all rules are evaluated simultaneously; there is no ordering. NACLs use lowest-number-first ordering.
- NACL changes apply **immediately** to all instances in the subnet — no reboot needed.
