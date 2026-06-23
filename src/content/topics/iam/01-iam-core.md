---
title: "IAM Core Concepts"
order: 0
topicTitle: "IAM, STS & AWS Organizations"
topicDomain: "secure"
topicService: "IAM"
topicOrder: 3
topicSummary: "Identity, access, policies, roles, STS federation, Organizations SCPs — the most-tested security domain."
topicTags: ["iam", "roles", "policies", "permissions", "least-privilege"]
---

# IAM Core Concepts

## Principal Types and Their Relationships

| Principal | Description | Can Assume Role | Referenced in Resource Policy |
|---|---|---|---|
| IAM User | Long-term credentials (access key + password) | Yes | Yes (ARN) |
| IAM Group | Collection of users — shares policies | No | **No — groups CANNOT be referenced in resource policies** |
| IAM Role | Short-term credential identity, assumed by entities | N/A (IS the role) | Yes (ARN) |
| AWS Service | EC2, Lambda, etc. | Yes (via trust policy) | Yes |
| Federated User | External identity via SAML/OIDC | Yes | Yes |

**Groups are organizational only** — they cannot be used as a principal in any resource-based policy (S3 bucket policy, KMS key policy, SQS queue policy, etc.). This is a frequent exam trap.

**Root account** has unrestricted access by default and cannot be restricted by SCPs. Best practice: do not use root except for account-level tasks (changing support plan, closing account, restoring IAM admin access). Enable MFA on root immediately.

IAM is **global** — users, groups, roles, and policies are not region-specific. Data stored in IAM is replicated globally.

---

## IAM Policy Types

### 1. Identity-Based Policies
Attached to IAM users, groups, or roles. Define what the principal can do. No `Principal` element.

- **AWS Managed Policies** — created and maintained by AWS, versioned, reusable across accounts, cannot edit. Example: `AmazonS3ReadOnlyAccess`
- **Customer Managed Policies** — created by you, versioned (up to 5 versions retained, can set default version), reusable across principals in same account, 6,144 character limit
- **Inline Policies** — embedded directly in a single user/group/role, deleted when principal is deleted, 1:1 relationship, no versioning, 2,048 char limit per user / 10,240 per role

### 2. Resource-Based Policies
Attached to the resource itself. **Must have a `Principal` element.**

Supported resources: S3 buckets, KMS keys, SQS queues, Lambda functions, Secrets Manager secrets, SNS topics, Glacier vaults, ECR repositories, IAM role trust policies, API Gateway, VPC endpoints.

- Grants cross-account access **without requiring AssumeRole** (caller keeps their own identity)
- Within same account: resource policy OR identity policy can grant access (union)
- Across accounts: **both resource policy AND identity policy must allow** (intersection)
- S3 bucket policy example: grants `s3:GetObject` to a specific IAM user in another account — that user can access S3 directly, no role assumption needed

### 3. Permission Boundaries
An IAM managed policy used to set the **maximum permissions** an IAM entity can have.

- Does NOT grant permissions on its own — only limits them
- Effective permissions = **intersection** of identity policy AND permission boundary
- Can be applied to **users and roles only** — NOT groups
- Does not affect resource-based policies (a resource policy can still allow access regardless of boundary)
- Common exam scenario: allow developers to create IAM roles but only with a permission boundary attached (prevents privilege escalation)

### 4. Service Control Policies (SCPs)
Applied at AWS Organizations OU or account level — see STS & Organizations file for full details.

### 5. Session Policies
Passed programmatically when assuming a role or federating (`AssumeRole`, `AssumeRoleWithSAML`, `GetFederationToken`). Limits permissions for that session only.

Effective permissions for session = intersection of (role's identity policy) AND (session policy). Cannot grant more than the role allows.

---

## Policy Evaluation Order (Critical for Exam)

AWS evaluates policies in this strict order. An **explicit Deny at any layer ends evaluation immediately.**

```
1. SCP (AWS Organizations)       — if no SCP allows, DENY
2. Resource-Based Policy          — if present + grants access, may allow cross-account
3. IAM Permission Boundary        — if set, caps the max permissions
4. Identity-Based Policy          — what the user/role is allowed
5. Session Policy                 — if present, further restricts the session
```

### Decision Logic
1. **Explicit DENY anywhere** → DENY (overrides everything — no exceptions)
2. **No matching Allow** → IMPLICIT DENY (default for all principals)
3. **Explicit Allow** (with no Deny) → ALLOW

### Same-Account vs Cross-Account

| Scenario | What Must Allow |
|---|---|
| Same account, identity policy only | Identity policy must allow |
| Same account, resource policy only | Resource policy must allow |
| Same account, both policies | Either one suffices (union) |
| Cross-account, resource policy only | Resource policy must allow + caller's identity policy must allow |
| Cross-account, role assumption | Caller's identity policy allows `sts:AssumeRole` + role's trust policy allows caller |

---

## IAM Roles Deep Dive

A role has exactly two policy types:

| Policy | Purpose | Key Element |
|---|---|---|
| **Trust Policy** | Who can assume this role (authentication) | `Principal` — lists the trusted entity (account, user, service) |
| **Permissions Policy** | What the role can do (authorization) | `Action`, `Resource` — standard IAM statements |

### sts:AssumeRole Flow
1. Caller calls `sts:AssumeRole` with the role ARN
2. STS validates the trust policy allows the caller as a principal
3. STS validates the caller's identity policy allows `sts:AssumeRole` on that ARN
4. STS returns: `AccessKeyId`, `SecretAccessKey`, `SessionToken`, `Expiration`
5. Caller uses temp credentials; they expire and must be re-assumed

### Role Session Duration

| Context | Default | Maximum |
|---|---|---|
| AssumeRole (same account) | 1 hour | 12 hours (set `MaxSessionDuration` on role) |
| AssumeRole (cross-account) | 1 hour | 12 hours |
| AssumeRoleWithSAML | 1 hour | 12 hours |
| AssumeRoleWithWebIdentity | 1 hour | 12 hours |
| AWS Console session via federation | 1 hour | 12 hours |

`MaxSessionDuration` on the role must be set to allow longer sessions (range: 3600–43200 seconds).

---

## Instance Profiles

- **Instance profile** = container that holds exactly one IAM role, used exclusively by EC2
- When you create a role for EC2 in the console, AWS automatically creates a matching instance profile with the same name
- CLI/CloudFormation users must create instance profiles separately: `aws iam create-instance-profile`
- EC2 retrieves credentials via IMDS: `http://169.254.169.254/latest/meta-data/iam/security-credentials/<role-name>`
- Credentials are automatically rotated by the EC2 service before expiry — applications using the SDK get this for free
- The **instance profile ARN** (not the role ARN) is what gets attached to an EC2 instance

**Exam trap**: An instance profile is NOT a role. You attach an instance profile to EC2, which contains the role. If you see "attach a role to EC2" in the console, under the hood it's an instance profile.

---

## Service-Linked Roles

- Pre-defined IAM roles created by and for an AWS service
- Trust policy is locked to the service and **cannot be modified**
- Permissions policy is defined by the service (may or may not be editable)
- Automatically created when you enable a service feature; listed under `aws-service-role/` path
- Examples: `AWSServiceRoleForElasticLoadBalancing`, `AWSServiceRoleForAutoScaling`, `AWSServiceRoleForECS`
- Can only be deleted after the associated service resource is deleted
- **SCPs do not restrict service-linked roles** — they operate outside SCP scope

---

## IAM Conditions Reference

### Common Global Condition Keys

| Condition Key | Use Case | Notes |
|---|---|---|
| `aws:SourceIp` | Restrict to IP ranges | Uses requester's public IP; does NOT work for VPC internal requests |
| `aws:VpcSourceIp` | Restrict to VPC private IP | Use this when requests come from inside a VPC |
| `aws:SourceVpc` | Restrict to specific VPC ID | Useful in S3 bucket policies for VPC endpoint access |
| `aws:SourceVpce` | Restrict to specific VPC endpoint ID | Narrower than SourceVpc |
| `aws:RequestedRegion` | Restrict which regions can be used | Good for data residency requirements |
| `aws:PrincipalOrgID` | Restrict to org members only | Use in resource policies for org-wide access |
| `aws:MultiFactorAuthPresent` | Require MFA | Set to `"true"` for sensitive actions |
| `aws:MultiFactorAuthAge` | MFA session freshness (seconds) | `DateLessThan` comparison |
| `aws:PrincipalTag/<tag-key>` | ABAC on the calling principal | Match principal tag to resource tag |
| `aws:ResourceTag/<tag-key>` | ABAC on the resource | e.g., `"Environment": "prod"` |
| `aws:CalledVia` | Which service calls on behalf of user | e.g., `"cloudformation.amazonaws.com"` |
| `sts:ExternalId` | Confused deputy protection | Required when granting access to third-party accounts |

### Condition Operators

| Operator | Use |
|---|---|
| `StringEquals` / `StringNotEquals` | Exact string match (case-sensitive) |
| `StringEqualsIgnoreCase` | Exact match, case-insensitive |
| `StringLike` / `StringNotLike` | Wildcard match (`*` and `?`) |
| `ArnEquals` / `ArnLike` | ARN comparison; ArnLike supports wildcards |
| `IpAddress` / `NotIpAddress` | CIDR range |
| `Bool` | Boolean (e.g., `aws:MultiFactorAuthPresent`) |
| `DateLessThan` / `DateGreaterThan` | Time-based restrictions |
| `Null` | Check if key is absent/present in the request |
| `NumericEquals` / `NumericLessThan` | Numeric comparisons |

### ABAC (Attribute-Based Access Control)
Tag-based policy that scales better than RBAC for large organizations — fewer policies needed.

```json
"Condition": {
  "StringEquals": {
    "aws:PrincipalTag/Department": "${aws:ResourceTag/Department}"
  }
}
```

Principals and resources must both be tagged identically. Supported in EC2, S3, DynamoDB, and many other services.

---

## IAM Access Analyzer

- Identifies resources **shared with external entities** (outside your account or organization)
- **Zone of trust**: Account-level (flags external accounts as findings) or Organization-level (flags outside-org access)
- **Supported resource types**: S3 buckets, IAM roles (trust policies), KMS keys, Lambda functions and layers, SQS queues, Secrets Manager secrets, SNS topics
- **Findings**: each finding is an external access path — review and archive (mark as intended) or resolve (remove access)
- **Policy generation**: analyzes CloudTrail activity logs (up to 90 days) → generates least-privilege policy based on actual API calls made by a principal
- **Policy validation**: checks policies for syntax errors, warnings, security issues, and best practice violations before deploying
- Near-real-time detection — does NOT require manual scans; resource changes trigger re-analysis

---

## Key IAM Hard Limits (Memorize)

| Resource | Default Limit |
|---|---|
| IAM users per account | 5,000 |
| IAM groups per account | 300 |
| IAM roles per account | 1,000 (soft, can increase) |
| Customer managed policies per account | 1,500 |
| Managed policies attached to one principal | 10 |
| Inline policies per user/group/role | 10 |
| Groups a single user can belong to | 10 |
| Access keys per IAM user | 2 (active or inactive) |
| MFA devices per IAM user | 8 |
| Versions of a managed policy retained | 5 (oldest non-default deleted when 6th is created) |
| Character limit — inline policy per user | 2,048 |
| Character limit — inline policy per role | 10,240 |
| Character limit — customer managed policy | 6,144 |

---

## Permission Boundaries — Exam Scenarios

### Developer Self-Service IAM Delegation
1. Admin creates `DeveloperBoundary` policy (e.g., allows only EC2, S3, Lambda)
2. Admin grants developers `iam:CreateRole` and `iam:AttachRolePolicy` but ONLY when boundary is attached:

```json
{
  "Effect": "Allow",
  "Action": ["iam:CreateRole", "iam:PutRolePolicy", "iam:AttachRolePolicy"],
  "Resource": "*",
  "Condition": {
    "StringEquals": {
      "iam:PermissionsBoundary": "arn:aws:iam::123456789012:policy/DeveloperBoundary"
    }
  }
}
```

3. Developer creates a role with `AdministratorAccess` — but the effective permissions are capped at `DeveloperBoundary`

### What Permission Boundaries Cannot Do
- Cannot grant permissions that the identity policy does not also grant
- Cannot be applied to IAM groups
- Do not affect resource-based policies
- Management account is not subject to SCPs but IS subject to permission boundaries

---

## Inline vs Managed Policy Decision Criteria

| Use Inline When | Use Managed When |
|---|---|
| Policy must be deleted with the entity | Multiple entities share the same policy |
| Strict 1:1 relationship required | You need versioning and rollback |
| Policy must not be accidentally reused | Central governance and audit is required |
| Temporary exceptional access | AWS maintains the policy (AWS Managed) |

---

## iam:PassRole — Common Exam Scenario

When creating a resource that will use an IAM role (Lambda, EC2, ECS task), the caller needs:
- Permission to create the resource (e.g., `lambda:CreateFunction`)
- **`iam:PassRole`** on the role ARN being passed to the service

Without `iam:PassRole`, the operation is denied even if the user has full Lambda permissions. This prevents users from escalating privileges by creating a resource with a more powerful role than they themselves have.

---

## Common Exam Traps

- **Groups cannot be principals** in resource-based policies (S3 bucket policies, KMS, SQS, etc.)
- **Permission boundary does not grant permissions** — identity policy AND boundary must both allow an action
- **Root account is never affected by SCPs** — management account is fully exempt
- **Implicit deny vs. explicit deny**: explicit deny overrides everything, including Allow statements in other policies
- **IAM is global** — not region-specific; only resource policies for regional services have region scope
- **`aws:SourceIp` does NOT work for VPC traffic** — use `aws:VpcSourceIp` for requests from inside a VPC
- **`iam:PassRole` is required** when delegating a role to an AWS service (Lambda, EC2, ECS)
- **Trust policy alone does nothing** — a role trusting a service doesn't mean it can DO anything; permissions policy is separate
- **Service-linked role trust policies cannot be edited** — you cannot change who or what can assume them
- **One user can belong to max 10 groups** — plan group structure with this limit in mind
- **Managed policies cap at 5 retained versions** — creating a 6th deletes the oldest non-default version automatically
- **S3 bucket ACLs are legacy** — bucket policies and IAM are preferred; ACLs do not support conditions
- **Resource policy for S3 cross-account**: resource policy in Account B must allow Account A entity + identity policy in Account A must allow the S3 action (both needed for cross-account)
