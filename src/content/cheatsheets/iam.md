---
title: "IAM & Security Cheatsheet"
domain: "secure"
order: 4
summary: "IAM policy types, evaluation logic, STS, Cognito, Organizations/SCPs — identity quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| IAM users per account | 5000 |
| IAM groups per account | 300 |
| IAM roles per account | 1000 |
| Managed policies per entity (user/group/role) | 10 |
| Inline policies | Unlimited (but tied to identity) |
| Groups per user | 10 |
| Users per group | No limit |
| MFA devices per user | 8 |
| IAM access keys per user | 2 |
| AssumeRole max session duration | 12 hours (default 1 hr; can set 1–12 hr) |
| AssumeRoleWithWebIdentity max session | 12 hours |
| AssumeRoleWithSAML max session | 12 hours |
| GetFederationToken max session | 36 hours |
| Password policy — minimum age | 1 day |
| Password policy — minimum length | 6 characters |

---

## Policy Types

| Policy Type | Attached To | Effect | Use Case |
|---|---|---|---|
| Identity-based | User, Group, Role | Allow or Deny | Grant permissions to principals |
| Resource-based | AWS resource (S3, SQS, KMS, etc.) | Allow or Deny | Cross-account access without assuming a role |
| Permission Boundary | User or Role | Limits max effective permissions | Restrict what a user/role can do even if identity policy allows more |
| Service Control Policy (SCP) | AWS Organization OU or account | Limits max permissions for all identities in scope | Guardrails across entire accounts/OUs |
| Session Policy | Passed at role assumption | Limits max permissions for that session | Temporary reduction of assumed role permissions |
| Access Control List (ACL) | Cross-account (S3, VPC) | Allow only | Legacy cross-account; use resource policies instead |

---

## Policy Evaluation Order

Evaluation when all policies apply:

1. **Explicit Deny** — any policy explicitly denying → DENY (cannot be overridden)
2. **SCP** — if no SCP allows → DENY
3. **Resource-based Policy** — if it explicitly allows → ALLOW (for same account; cross-account also needs identity policy)
4. **Permission Boundary** — if no boundary allows → DENY
5. **Session Policy** — if no session policy allows → DENY
6. **Identity Policy** — if no identity policy allows → DENY (implicit deny)
7. Default: **Implicit Deny**

**Cross-account access logic:** Both the identity policy in the source account AND the resource policy in the target account must allow the action.

---

## Policy Evaluation — SCP Modes

| Mode | How It Works | Default Effect |
|---|---|---|
| Deny-list (default) | Start with FullAWSAccess SCP; add explicit Deny SCPs to restrict | Permissive; must add denies |
| Allow-list | Remove FullAWSAccess; add explicit Allow SCPs for permitted services | Restrictive; must add allows |

**SCP does NOT apply to:** Management account, service-linked roles, root user actions for account tasks.
**SCP alone does NOT grant permissions** — an IAM policy must also allow the action.

---

## STS APIs

| API | Use Case | Principal | Max Duration |
|---|---|---|---|
| AssumeRole | Role switching, cross-account, service access | IAM user, role, service | 12 hours |
| AssumeRoleWithSAML | Enterprise SSO via SAML 2.0 (ADFS, Okta) | SAML-authenticated user | 12 hours |
| AssumeRoleWithWebIdentity | Web/mobile app using Cognito, Google, Facebook | Web identity token | 12 hours |
| GetFederationToken | Create temp credentials for custom identity broker | IAM user (not role) | 36 hours |
| GetSessionToken | Enforce MFA for API calls | IAM user | 36 hours |

**External ID:** Used in cross-account AssumeRole to prevent confused deputy attacks. Third party provides External ID in trust policy.

---

## IAM Roles — Trust Policy vs Permission Policy

| Policy | Purpose | Example |
|---|---|---|
| Trust policy | Who can ASSUME this role | `"Principal": {"Service": "ec2.amazonaws.com"}` |
| Permission policy | What actions the role can DO | `"Action": "s3:GetObject"` |

**Common trust principals:** EC2 instances (`ec2.amazonaws.com`), Lambda (`lambda.amazonaws.com`), cross-account IAM role ARN, Cognito Identity Pools, SAML provider.

---

## Cognito User Pools vs Identity Pools

| Feature | User Pools | Identity Pools |
|---|---|---|
| Purpose | Authentication (who you are) | Authorization (what you can access) |
| Provides | JWT tokens (ID, Access, Refresh) | Temporary AWS credentials (STS) |
| Users | Manages user directory (sign up/sign in) | Federated identities (Google, Facebook, Cognito User Pool) |
| Output | Token for app authentication | IAM role credentials for AWS API access |
| MFA | Yes | No (handled by user pool or IdP) |
| Use case | App login, user management, OAuth 2.0 | Access AWS services directly from app |

**Combined pattern:** User Pool authenticates user → returns JWT → Identity Pool exchanges JWT for STS credentials → app calls AWS APIs.

---

## Common IAM Patterns

**EC2 to S3:** Attach IAM role to EC2 instance profile. Never use access keys on EC2.

**Cross-account S3 access:** Option A: Resource policy on S3 bucket allows source account role. Option B: Source account role assumes role in target account.

**Enforce MFA:** Use `aws:MultiFactorAuthPresent: true` condition in policy. Apply to sensitive actions like IAM key deletion.

**Permission Boundary use case:** Allow a team to create IAM roles but restrict what permissions those roles can have. Set boundary on all roles they create.

**Service-linked roles:** Pre-defined roles with fixed permissions for specific AWS services (e.g., `AWSServiceRoleForAutoScaling`). Cannot modify trust policy.

---

## Exam Traps

- **Explicit Deny always wins**, regardless of what any other policy says. Even if 10 policies allow, one explicit deny overrides all.
- **SCP does NOT grant permissions.** SCP + IAM policy both needed. SCP is a ceiling, not a grant.
- **SCP does NOT apply to the management account** of the organization.
- **Permission Boundary limits but does not grant.** Both the boundary AND an identity policy must allow an action.
- **Root account cannot be restricted by SCPs** for certain actions (closing account, accessing billing, etc.).
- **IAM groups cannot be used as principals** in resource-based policies (only users and roles can).
- **IAM is global** — not region-specific. Users, roles, and policies are account-wide.
- **Managed policies have a 10-policy-per-entity limit.** Inline policies have no limit but are harder to manage.
- **AssumeRoleWithWebIdentity** is for mobile/web apps. Cognito Identity Pools typically wrap this.
- **GetFederationToken** is for custom identity brokers using IAM user credentials — not roles.
- **Access keys should never be embedded in code** — use IAM roles on EC2, ECS, Lambda for credential management.
- **A role can be assumed by multiple principals** — it is not tied to a specific account or user.
- **Cognito User Pool ≠ Identity Pool.** User Pool = authentication. Identity Pool = AWS authorization.
- **SAML federation requires SAML provider in IAM** and a trust relationship in the role's trust policy.
