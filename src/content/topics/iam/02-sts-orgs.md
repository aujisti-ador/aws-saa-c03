---
title: "STS, Federation & AWS Organizations"
order: 1
---

# STS, Federation & AWS Organizations

## AWS STS (Security Token Service)

STS issues **temporary security credentials** consisting of three parts:
- `AccessKeyId` — identifies the temporary key
- `SecretAccessKey` — signs requests
- `SessionToken` — must be passed with every request (distinguishes temp from permanent creds)

Temporary credentials expire — applications must detect expiry and re-assume the role.

### STS API Operations

| API Call | Use Case | Max Duration |
|---|---|---|
| `AssumeRole` | Switch to another role (same or cross-account) | 43,200s (12 hr) |
| `AssumeRoleWithSAML` | Enterprise SSO via SAML 2.0 (ADFS, Okta, Ping) | 43,200s (12 hr) |
| `AssumeRoleWithWebIdentity` | OIDC providers (Google, Facebook, Cognito) | 43,200s (12 hr) |
| `GetFederationToken` | Broker issues temp creds for federated users | 129,600s (36 hr) |
| `GetSessionToken` | Add MFA enforcement to long-term credentials | 129,600s (36 hr) |

**Default duration for all AssumeRole calls**: 3,600 seconds (1 hour). To extend, both the caller must request a longer duration AND the role's `MaxSessionDuration` must permit it.

**Minimum duration**: 900 seconds (15 minutes) for all STS calls.

STS is a **global service** but can be made regional — send requests to `sts.<region>.amazonaws.com` for lower latency and to avoid relying on `sts.amazonaws.com` global endpoint.

---

## AssumeRole Deep Dive

### Same-Account Role Assumption
1. IAM entity has permission: `sts:AssumeRole` on the role ARN in identity policy
2. Role's trust policy allows the IAM entity as `Principal`
3. STS validates both and returns temp credentials

### Cross-Account Role Assumption
```
Account A (Trusting entity)         Account B (Role owner)
──────────────────────────          ─────────────────────
IAM User policy:                    Role Trust Policy:
  sts:AssumeRole                      "Principal": {
  on role ARN in Account B    →         "AWS": "arn:aws:iam::AccountA-ID:user/Alice"
                                      }
                                    Role Permission Policy:
                                      (actions in Account B)
```

Both sides must allow — caller's identity policy AND role's trust policy.

### ExternalId — Confused Deputy Problem
When Account B's role is assumable by a third-party SaaS tool in Account C:
- Without ExternalId: any Account C customer could potentially trick the SaaS into accessing Account B's data
- With ExternalId: Account B adds a unique secret to the trust policy condition; only the legitimate SaaS customer (who knows the ExternalId) can trigger the assumption

```json
"Condition": {
  "StringEquals": {
    "sts:ExternalId": "unique-secret-per-customer-1234"
  }
}
```

---

## AssumeRoleWithSAML — Enterprise Federation

### Flow
1. User authenticates to corporate IdP (ADFS, Okta, Ping Identity)
2. IdP generates SAML 2.0 assertion (XML document proving identity + attributes)
3. User (or browser) sends SAML assertion to STS
4. STS validates assertion against the SAML provider registered in IAM
5. STS returns temp credentials scoped to the mapped IAM role
6. User can optionally be redirected to AWS Console via SSO URL

### Configuration Requirements
- Register the IdP as a **SAML identity provider** in IAM (`iam:CreateSAMLProvider`)
- Map SAML attributes to IAM roles using `https://aws.amazon.com/SAML/Attributes/Role` attribute
- Max session: 12 hours
- Useful for console access without creating IAM users for each employee

---

## AssumeRoleWithWebIdentity — Web / Mobile Federation

### Flow
1. User authenticates with web IdP (Google, Amazon, Facebook, or any OIDC provider)
2. IdP returns OIDC JWT token
3. Application calls `AssumeRoleWithWebIdentity` with the JWT
4. STS validates JWT against the OIDC provider ARN registered in IAM
5. STS returns temp credentials mapped to an IAM role

**Current best practice**: Use **Amazon Cognito Identity Pools** instead of calling `AssumeRoleWithWebIdentity` directly. Cognito adds:
- Unauthenticated (guest) identity support
- Token refresh management
- Unified access for multiple IdPs
- Enhanced flow that avoids exposing AWS credentials to client

---

## Amazon Cognito

### Cognito User Pools (Authentication)
- Managed user directory — sign up, sign in, password management
- Supports federation with social IdPs (Google, Facebook) and enterprise IdPs (SAML/OIDC)
- Issues **JWT tokens** (ID token, access token, refresh token)
- Does NOT grant AWS credentials — only authentication
- Used for: app login, user management, MFA, email/phone verification

### Cognito Identity Pools (Authorization — AWS Credentials)
- Maps authenticated (or unauthenticated) identities to **IAM roles**
- Calls `AssumeRoleWithWebIdentity` under the hood to get temp AWS credentials
- Supports: Cognito User Pools, social IdPs, SAML, OpenID Connect, developer-authenticated identities
- Two role mappings: authenticated users → one IAM role, unauthenticated (guest) → another IAM role
- Role selection can be rule-based on user attributes

### Exam Trap: User Pool vs Identity Pool

| Feature | User Pool | Identity Pool |
|---|---|---|
| Purpose | Authentication (who you are) | Authorization (AWS access) |
| Output | JWT token | Temporary AWS credentials |
| AWS credentials | No | Yes |
| IAM role mapping | No | Yes |
| Guest access | No | Yes (unauthenticated) |

---

## AWS Organizations

### Structure

```
Root
└── Management Account (formerly "master account")
    ├── Root OU
    │   ├── Production OU
    │   │   ├── Account A
    │   │   └── Account B
    │   ├── Development OU
    │   │   └── Account C
    │   └── Security OU
    │       └── Log Archive Account
    └── (Management account itself — never in a member OU)
```

- **Maximum OU nesting depth**: 5 levels
- **Management account**: pays for all member accounts, not subject to SCPs
- **Member accounts**: can be invited (existing) or created new within the org
- **Delegated administrator**: designate a member account to manage specific services (GuardDuty, Security Hub, Macie, etc.)

### Key Features

| Feature | Description |
|---|---|
| Consolidated billing | Single payment method, volume discounts on EC2/S3/RDS |
| AWS RAM | Share resources (subnets, Transit Gateways, License Manager) across accounts |
| CloudTrail organization trail | Single trail captures API calls across all accounts |
| AWS Config aggregator | Centralized compliance view across all accounts |
| Centralized S3 log bucket | All accounts write logs to a central security account |
| Service Control Policies | Maximum permission guardrails on accounts/OUs |

---

## Service Control Policies (SCPs) — Full Reference

### What SCPs Are
- JSON policy documents attached to the **root, OUs, or individual accounts**
- Set the **maximum allowed permissions** for all IAM principals in scope
- Apply to **every principal** in the account/OU: users, roles, root user of member accounts
- Do NOT apply to: management account, service-linked roles

### What SCPs Are NOT
- SCPs do not grant permissions — they only restrict
- An SCP Allow does NOT mean an IAM identity is allowed; the IAM identity also needs an Allow
- SCPs cannot override AWS account root's permissions in the management account

### SCP Evaluation Logic
Both the SCP AND the IAM identity policy must allow an action for it to be permitted.

```
SCP allows?   IAM Policy allows?   Result
Yes           Yes                  ALLOW
Yes           No                   DENY (implicit)
No            Yes                  DENY (SCP blocks)
No            No                   DENY
```

### SCP Strategy Patterns

**Deny-list pattern** (default — more permissive to start):
1. Attach `FullAWSAccess` SCP to root (allows everything)
2. Attach specific DENY SCPs to OUs/accounts to block specific services or actions

**Allow-list pattern** (more restrictive):
1. Remove `FullAWSAccess` from OU/account
2. Attach SCPs that explicitly allow only the needed services

### Common SCP Examples

**Deny leaving the organization:**
```json
{"Effect": "Deny", "Action": "organizations:LeaveOrganization", "Resource": "*"}
```

**Restrict regions (only allow us-east-1 and us-west-2):**
```json
{
  "Effect": "Deny",
  "NotAction": ["iam:*", "sts:*", "support:*"],
  "Resource": "*",
  "Condition": {
    "StringNotEquals": {"aws:RequestedRegion": ["us-east-1", "us-west-2"]}
  }
}
```

**Deny disabling CloudTrail:**
```json
{"Effect": "Deny", "Action": ["cloudtrail:DeleteTrail", "cloudtrail:StopLogging"], "Resource": "*"}
```

### SCP Inheritance
- SCPs are inherited down the hierarchy: Root → OU → Account
- A child account is subject to ALL SCPs applied to it, its parent OU, grandparent OU, and root
- An SCP deny at any level blocks the action regardless of allows lower down

---

## Data Perimeter with aws:PrincipalOrgID

Use in resource-based policies to restrict access to principals from your organization only:

```json
{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::my-bucket/*",
  "Condition": {
    "StringEquals": {
      "aws:PrincipalOrgID": "o-xxxxxxxxxxxx"
    }
  }
}
```

This is the **data perimeter pattern** — ensures even if credentials are stolen and used from outside your org, access is denied. Combined with `aws:SourceVpc` or `aws:SourceVpce` for VPC-only access.

---

## AWS IAM Identity Center (SSO)

Formerly called AWS Single Sign-On. Centralized access management for multiple AWS accounts and applications.

### Components

| Component | Description |
|---|---|
| Identity Source | Where users and groups live: IAM Identity Center (built-in), AD (via Directory Service), external SAML 2.0 IdP |
| Permission Sets | Collection of IAM policies that define what users can do — deployed as IAM roles in each account |
| Account Assignments | Map a user/group + permission set to specific AWS accounts |
| Application assignments | Assign users/groups to SAML 2.0 applications (Salesforce, Slack, etc.) |

### How It Works
1. User signs in to IAM Identity Center portal (SSO URL)
2. Portal shows all assigned AWS accounts and applications
3. User selects an account + permission set → IAM Identity Center assumes the corresponding IAM role
4. User gets temp credentials or console access

### SCIM Provisioning
Automatic user/group sync from external IdP (Azure AD, Okta) to IAM Identity Center using SCIM 2.0 protocol. Eliminates manual user management.

### Exam Key Facts
- **Permission sets** in IAM Identity Center correspond to **IAM roles** in each member account
- One SSO session can give access to multiple AWS accounts
- Replaces the legacy pattern of maintaining IAM users in every account
- Works with AWS Organizations — must have Organizations enabled
- Supports attribute-based access control (ABAC) using user attributes from the identity source

---

## AWS Directory Service

| Service | Description | Use Case |
|---|---|---|
| **AWS Managed Microsoft AD** | Full Microsoft Active Directory in AWS, managed by AWS, supports trust with on-prem AD | Domain join EC2, MFA, LDAP apps, IAM Identity Center |
| **AD Connector** | Proxy that redirects requests to on-prem AD — no data cached in AWS | Use on-prem AD without syncing data to AWS |
| **Simple AD** | Lightweight Samba-based directory, no trust relationships, no MFA | Small orgs, cheap, basic LDAP/Kerberos needs |

### Exam Differentiators
- **Managed Microsoft AD**: choose when you need MFA, schema extensions, or a trust with on-prem (true AD in AWS)
- **AD Connector**: choose when AD data must stay on-prem (compliance), proxy only
- **Simple AD**: choose for lowest cost, no on-prem AD, no advanced AD features

---

## Common Exam Traps

- **SCP on management account has no effect** — management account is always exempt from SCPs
- **SCPs don't affect service-linked roles** — these operate outside SCP scope
- **SCP Allow does NOT mean access is granted** — both SCP and IAM identity policy must allow
- **`iam:PassRole` is NOT blocked by SCPs** in typical patterns but IS subject to IAM identity policy
- **Cognito user pool ≠ identity pool**: user pool = authentication/JWT, identity pool = AWS credentials
- **AssumeRoleWithWebIdentity directly (without Cognito) is NOT recommended** for new apps
- **STS is global by default** — regional STS endpoints exist for resilience
- **GetFederationToken** creates temp creds but the returned creds are scoped by the IAM user's policies plus any supplied session policy — commonly tested with brokers
- **SCP deny-list vs allow-list**: FullAWSAccess SCP at root enables deny-list pattern; removing it requires allow-list
- **ExternalId is not a secret** shared with AWS — it's shared between you and the third party only; AWS just validates it's present in the trust policy
- **OU max depth is 5 levels** — root is level 1, so you can have 4 nested OUs below root
- **Delegated administrator accounts** can manage org-level services (GuardDuty, Security Hub) without using the management account for day-to-day operations
