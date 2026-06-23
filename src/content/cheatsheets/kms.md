---
title: "KMS & Encryption Cheatsheet"
domain: "secure"
order: 5
summary: "KMS key types, envelope encryption, rotation, CloudHSM — encryption quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| KMS API requests | 10,000 per second (default; varies by region and API) |
| CMK key size (symmetric) | 256-bit AES-GCM |
| CMK key size (RSA) | 2048, 3072, 4096 bits |
| CMK key size (ECC) | 256, 384, 521 bits |
| Max data you can encrypt directly with KMS | 4 KB |
| Auto-rotation period (AWS managed keys) | 1 year (cannot change) |
| Auto-rotation period (CMK symmetric) | 1 year (when enabled; cannot change interval) |
| Key aliases per key | Unlimited |
| Grants per key | 50,000 |
| Pending deletion wait period | 7 to 30 days (default 30) |
| Multi-region key replicas | Up to 100 replicas across regions |
| CloudHSM cluster minimum HSMs | 2 (for HA) |
| CloudHSM — FIPS level | 140-2 Level 3 |

---

## KMS Key Types

| Key Type | Created By | Key Material | Rotation | Cross-Account | Cost |
|---|---|---|---|---|---|
| AWS Managed Key | AWS (for services) | AWS-generated | Automatic (1 yr) | No | Free |
| Customer Managed Key (Symmetric) | You | AWS-generated or imported | Optional auto (1 yr) or manual | Yes (via key policy) | $1/month + API calls |
| Customer Managed Key (Asymmetric) | You | AWS-generated | Manual only | Yes | $1/month + API calls |
| Imported Key Material | You | You provide | Manual only | Yes | $1/month + API calls |

**AWS Managed Keys** (e.g., `aws/s3`, `aws/rds`) — you cannot manage, rotate manually, or delete.
**CMK (Symmetric)** — AES-256; same key for encrypt/decrypt. Most AWS services use symmetric.
**CMK (Asymmetric)** — public/private key pair; used for signing, verification, public-key encryption outside AWS.
**Imported Key Material** — you control the key outside AWS; rotation requires new key creation + alias update.

---

## Envelope Encryption — 5 Steps

Envelope encryption is used for data larger than 4 KB:

1. **Request Data Encryption Key (DEK)** from KMS (`GenerateDataKey` API) → returns plaintext DEK + encrypted DEK.
2. **Encrypt data** locally using plaintext DEK (outside KMS; no KMS API call per record).
3. **Discard plaintext DEK** from memory after encryption.
4. **Store encrypted DEK** alongside encrypted data (e.g., in S3 object metadata, DynamoDB attribute).
5. **Decrypt flow:** Send encrypted DEK to KMS (`Decrypt` API) → get plaintext DEK → decrypt data locally.

**Key insight:** KMS only decrypts the DEK, never the actual data. Data decryption happens locally.
**Used by:** S3 SSE-KMS, DynamoDB encryption, EBS, Secrets Manager, Parameter Store (SecureString).

---

## Key Rotation

| Rotation Type | Supported Keys | When | Key Material Changes | Old Key Usable |
|---|---|---|---|---|
| Automatic rotation | AWS Managed, CMK Symmetric | Every 1 year | New backing key generated; alias unchanged | Yes (decrypts old ciphertext) |
| Manual rotation | All types | Anytime | Create new key; update alias to point to it | Old key kept for decryption |
| Imported key rotation | Imported material | Manual only | Re-import new material or create new key | Old key kept or deleted |

**Rotation does NOT change the key ID or ARN** (for auto-rotation). Old plaintext encrypted with old backing key is decrypted automatically.
**Best practice:** Keep old CMK enabled after rotation until all old ciphertext has been re-encrypted with the new key.

---

## KMS vs CloudHSM

| Feature | KMS | CloudHSM |
|---|---|---|
| FIPS Compliance | 140-2 Level 2 | 140-2 Level 3 |
| Key control | Shared infrastructure (but your keys) | Single-tenant dedicated HSM hardware |
| AWS access to keys | AWS can access key metadata (not plaintext) | AWS has NO access to key material |
| HA / Recovery | Multi-AZ by default | You manage HA (min 2 HSMs in cluster) |
| Integration | Native with most AWS services | Manual integration via CloudHSM Client SDK |
| Cost | Pay-per-API call + $1/CMK/month | ~$1.60/HSM/hour |
| Symmetric encryption | AES-256 | Yes |
| Asymmetric encryption | RSA, ECC | Yes, plus others (ECDSA, RSA OAEP) |
| Use case | Most workloads; convenient; AWS-managed | Regulatory requirements, Oracle TDE, strict isolation |
| Root of Trust | AWS-managed | Customer-controlled |

---

## S3 Encryption Headers

| Header Value | Encryption Type | Key Managed By |
|---|---|---|
| `x-amz-server-side-encryption: AES256` | SSE-S3 | AWS (S3 managed) |
| `x-amz-server-side-encryption: aws:kms` | SSE-KMS | AWS KMS (your CMK or AWS managed) |
| `x-amz-server-side-encryption: aws:kms:dsse` | DSSE-KMS (dual-layer) | AWS KMS (two layers of encryption) |
| `x-amz-server-side-encryption-customer-algorithm: AES256` | SSE-C | You (key sent per request) |

To enforce SSE-KMS on a bucket: use bucket policy condition `"s3:x-amz-server-side-encryption": "aws:kms"`.
To enforce encryption in transit: bucket policy denies requests where `"aws:SecureTransport": "false"`.

---

## Key Policy vs IAM Policy

KMS requires **both** the key policy AND the IAM policy to allow access:
- **Key Policy:** Must explicitly allow the account/principal. Default key policy allows account root.
- **IAM Policy:** Principal must have IAM permission for the KMS action.

To allow cross-account: Key policy allows external account's root or specific role, AND that account's IAM policy allows the KMS action.

**KMS Grants:** Temporary, fine-grained delegation of key usage permissions. Used by AWS services internally (e.g., EBS grants KMS access to decrypt when attaching volume).

---

## Common Patterns

**Secrets Manager + KMS:** Secrets Manager encrypts secret values using a KMS CMK. Rotation Lambda needs KMS Decrypt + GenerateDataKey permissions.

**S3 + KMS cross-account:** Source account uploads with KMS key from target account → target account can decrypt with their CMK. Requires key policy to allow source account.

**Parameter Store SecureString:** Uses KMS to encrypt values. Standard tier: free with AWS managed key. Advanced tier: supports key policies per parameter.

**CloudHSM for Oracle TDE:** CloudHSM integrates with Oracle's native encryption (TDE) when you need to manage keys outside AWS KMS.

---

## Exam Traps

- **Max direct encryption with KMS is 4 KB** — use envelope encryption for anything larger.
- **AWS Managed Keys cannot be deleted or rotated manually** — rotation is automatic, period is fixed at 1 year.
- **Auto-rotation does NOT change key ID or ARN** — old ciphertext decrypts transparently.
- **Imported key material rotation must be done manually** — must delete and re-import or create a new key.
- **CloudHSM is FIPS 140-2 Level 3; KMS is Level 2.** Use CloudHSM when Level 3 is required.
- **KMS key deletion has a minimum 7-day waiting period** (default 30 days). Data encrypted with that key becomes permanently inaccessible.
- **SSE-C requires HTTPS** — AWS will reject SSE-C requests over HTTP.
- **SSE-KMS calls GenerateDataKey on upload and Decrypt on download** — can hit KMS request quota at high throughput.
- **Multi-region keys have the same key ID and material** in each region — can decrypt ciphertext across regions without re-encryption.
- **Key policy alone is not sufficient** — IAM policies must also grant permission unless the key policy explicitly delegates to IAM.
- **CloudHSM is not backed up automatically** — must configure CloudHSM backup before using. Losing all HSMs = losing keys permanently.
- **KMS keys are regional** — a key in us-east-1 cannot directly decrypt data in us-west-2.
