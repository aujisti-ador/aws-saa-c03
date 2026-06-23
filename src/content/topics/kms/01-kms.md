---
title: "AWS KMS & Encryption"
order: 0
topicTitle: "AWS KMS & Encryption"
topicDomain: "secure"
topicService: "KMS"
topicOrder: 4
topicSummary: "KMS key types, envelope encryption, key policies, grants, CloudHSM, and encryption across AWS services."
topicTags: ["kms", "encryption", "cmk", "envelope", "hsm"]
---

# AWS KMS & Encryption

## KMS Key Types

| Key Type | Who Manages | Key Policy Control | Rotation | Cost | Cross-Account |
|---|---|---|---|---|---|
| **AWS owned keys** | AWS (internal) | None — invisible to you | AWS-managed | Free | No |
| **AWS managed keys** (`aws/service`) | AWS for a service | View only, cannot edit | Every 3 years (auto) | Free | No |
| **Customer managed keys (CMK)** | You | Full control | Optional annual (must enable) | $1/month + $0.03/10K API calls | Yes |
| **Imported key material** | You (material) | Full control | Manual only (no auto) | $1/month + API calls | Yes |

### Key Material Origin Options (for CMK)
- `KMS` — AWS generates and manages key material (default, most common)
- `EXTERNAL` — you import your own key material (256-bit symmetric AES key for symmetric CMKs)
- `AWS_CLOUDHSM` — key material generated and stored in your CloudHSM cluster

### Symmetric vs Asymmetric CMKs

| Feature | Symmetric (AES-256-GCM) | Asymmetric (RSA / ECC) |
|---|---|---|
| Key material | Single secret key | Public-private key pair |
| Operations | Encrypt, decrypt, GenerateDataKey | Encrypt/decrypt OR sign/verify (not both) |
| Key downloadable | Never (stays in KMS) | **Public key is downloadable** |
| Use cases | S3, EBS, RDS, most AWS services | Digital signing, TLS, cross-region without API call |
| Auto-rotation | Yes (annual, if enabled) | **No — cannot auto-rotate** |
| Called by | Must call KMS API | Public key operations can happen locally |

---

## Envelope Encryption (Critical Concept)

KMS keys can only **directly encrypt data up to 4 KB**. For larger data, AWS uses envelope encryption.

### How It Works

```
ENCRYPT:
1. Call KMS GenerateDataKey(KeyId=CMK-ARN)
2. KMS returns:
   - Plaintext DEK (Data Encryption Key, 256-bit AES)
   - Encrypted DEK (encrypted under your CMK — stored alongside data)
3. Encrypt your data locally with the plaintext DEK
4. Discard/zero the plaintext DEK from memory
5. Store: [Encrypted Data] + [Encrypted DEK]
   (AWS never stores the plaintext DEK)

DECRYPT:
1. Retrieve [Encrypted Data] + [Encrypted DEK]
2. Call KMS Decrypt(CiphertextBlob=Encrypted DEK)
3. KMS returns plaintext DEK
4. Decrypt data locally with plaintext DEK
5. Discard plaintext DEK from memory
```

### Why Envelope Encryption?
- Data never travels to KMS — only the small DEK does (reduces latency, cost, and data transfer)
- Same CMK can protect unlimited amounts of data via different DEKs
- Rotating the CMK does not require re-encrypting existing data (old DEKs can still be decrypted with old key version)
- Compliance requirement: key material never leaves your CMK boundary in plaintext

All AWS services that encrypt data (S3 SSE-KMS, EBS, RDS, Secrets Manager, etc.) use this pattern automatically.

---

## KMS Key Policies

Every CMK has **exactly one key policy**. Unlike most AWS resources, KMS requires a key policy — IAM policies alone cannot grant access to a KMS key.

### Default Key Policy (when no custom policy set)
```json
{
  "Effect": "Allow",
  "Principal": {"AWS": "arn:aws:iam::ACCOUNT-ID:root"},
  "Action": "kms:*",
  "Resource": "*"
}
```
This gives the AWS account full access and allows IAM policies to further delegate access. Without this statement, **no one can manage the key** (even the account root is locked out).

### Custom Key Policy Components
- **Key administrators**: can manage the key (enable, disable, schedule deletion, update policy) but cannot encrypt/decrypt with it unless also granted usage
- **Key users**: can use the key for cryptographic operations (encrypt, decrypt, generate data keys)
- **External account access**: add the external account root as a principal in the key policy, then create an IAM policy in the external account

### Cross-Account Key Access
Two steps required:
1. **Key policy in Account A** must allow Account B (root or specific role) as a principal
2. **IAM policy in Account B** must allow the KMS actions on the key ARN in Account A

AWS managed keys (`aws/service`) **cannot be used cross-account** — only customer managed keys support cross-account via key policy.

---

## KMS Grants

Grants are an alternative to key policy for temporary or programmatic delegation.

| Feature | Key Policy | Grant |
|---|---|---|
| Who creates | Key administrator | Key user with `kms:CreateGrant` |
| Persistence | In the key policy document | Independent grant resource |
| Scope | Broad (all sessions) | Specific principal + operations |
| Revocation | Edit key policy | `kms:RetireGrant` or `kms:RevokeGrant` |
| Use by AWS services | No | Yes — SSM, Secrets Manager, etc. use grants |

- Grants are attached to the KMS key (not to IAM)
- Bypass IAM policies — if a grant exists for a principal, they can perform the granted operations
- AWS services like AWS Secrets Manager, AWS SSM, and Amazon EBS create grants automatically when you use a CMK
- Grants can include a **grant constraint** (e.g., `EncryptionContextEquals`) to restrict when the grant applies

---

## Key Rotation

### Automatic Rotation (Symmetric CMK only)
- Enabled per-key: `aws kms enable-key-rotation`
- Rotates **annually** (every 365 days)
- KMS generates new cryptographic material; old material is retained for decryption of previously encrypted data
- **Key ID and ARN do not change** — applications do not need updating
- Key alias still points to the same key — transparent to applications
- Cannot auto-rotate: asymmetric keys, imported key material, AWS managed keys (AWS rotates these on its own schedule), AWS owned keys

### Manual Rotation
1. Create a new CMK (new key ID and ARN)
2. Update the application or alias to use the new key ARN
3. Re-encrypt any existing data with the new key (if needed)
4. Disable but do not immediately delete the old key (keep for decryption of old data)
5. Delete old key only after confirmed no data encrypted with it remains

Using **key aliases** for manual rotation: update the alias target from old key to new key — zero application changes.

### Key Deletion
- Mandatory **waiting period**: 7 to 30 days (configurable, default 30 days)
- During waiting period: key can be cancelled from deletion
- After deletion: **data encrypted with the key is permanently unrecoverable**
- Recommendation: disable the key first, monitor CloudWatch for `kms:Decrypt` usage, then schedule deletion

---

## Multi-Region Keys

- **Primary key** in one region, **replica keys** in other regions
- Same key material and key ID in all regions — ciphertext encrypted in one region can be **decrypted in another without re-encryption**
- Each replica has its own ARN (`arn:aws:kms:<region>:...`)
- Key rotation happens at the primary; replicas receive the same material
- Use cases:
  - Global applications needing low-latency encryption/decryption per region
  - Disaster recovery — encrypted data in us-east-1 can be decrypted in eu-west-1
  - Active-active multi-region databases (DynamoDB Global Tables, Aurora Global Database)
- Multi-Region keys are NOT global keys — each region still manages its replica independently
- Replication is manual: `aws kms replicate-key --key-id <primary-arn> --replica-region <region>`

---

## AWS CloudHSM

### Overview
Dedicated Hardware Security Module (HSM) appliance running inside **your VPC**. AWS provisions the hardware but you manage all key material.

| Feature | KMS | CloudHSM |
|---|---|---|
| FIPS 140-2 level | **Level 2** | **Level 3** |
| Key management | AWS manages HSMs | You manage entirely |
| AWS recovery | AWS can recover | **AWS cannot recover if you lose credentials** |
| Integration | Native AWS service integration | Custom application via PKCS#11 / JCE / CNG APIs |
| Availability | Managed by AWS | You must set up CloudHSM clusters |
| Cost | Per-key + API calls | ~$1.60/hour per HSM instance |
| Multi-tenant | Yes (logical isolation) | No — dedicated hardware |

### CloudHSM Clusters
- Deploy at least 2 HSMs in different AZs for high availability
- Keys are automatically synchronized across all HSMs in the cluster
- Used as a **custom key store** in KMS — KMS uses CloudHSM to generate/store key material while KMS API remains the interface

### Use Cases
- Regulatory compliance requiring **FIPS 140-2 Level 3** (government, financial services)
- Transparent Data Encryption (TDE) for Oracle Database or Microsoft SQL Server
- SSL/TLS offloading (HSM performs private key operations)
- Custom applications that need HSM APIs (PKCS#11, JCE, Microsoft CNG)
- Certificate authority (CA) private key storage

---

## KMS Integration with AWS Services

### S3 Encryption

| Encryption Type | Key Management | Header Required | Notes |
|---|---|---|---|
| SSE-S3 (AES-256) | S3 manages keys | `x-amz-server-side-encryption: AES256` | Free, no KMS charges |
| SSE-KMS | KMS CMK | `x-amz-server-side-encryption: aws:kms` | KMS API call per object, CMK audit trail |
| SSE-C | Customer provides key | Customer must provide key on every request | AWS never stores the key |
| Client-side encryption | Customer encrypts before upload | N/A | Data encrypted before leaving client |

SSE-KMS adds a KMS API call on every S3 object GET/PUT — at high throughput this can hit KMS request rate limits. Use S3 Bucket Keys to reduce KMS calls (batches DEK generation).

### EBS Encryption
- Encrypted at rest (AES-256) and in transit between EC2 and EBS
- Encryption is set **at volume creation** — cannot encrypt an existing unencrypted volume directly
- To encrypt an unencrypted volume: **snapshot → copy snapshot with encryption enabled → create volume from encrypted snapshot**
- To encrypt an unencrypted AMI: copy the AMI and enable encryption during copy
- `EbsEncryptionByDefault` account setting: all new volumes and snapshots are automatically encrypted using the default CMK
- KMS CMK must be in the same region as the EBS volume
- Snapshots inherit encryption status of the source volume

### RDS Encryption
- At-rest encryption must be **configured at DB instance creation** — cannot be added later
- Encrypts: DB instance storage, automated backups, read replicas (if source is encrypted), snapshots
- To encrypt an existing unencrypted RDS instance: snapshot → copy snapshot with encryption → restore as new encrypted instance
- Cross-region read replicas: can use a different CMK in the destination region
- Aurora: cluster-level encryption using CMK

### Secrets Manager
- Secrets encrypted using CMK (default: `aws/secretsmanager` managed key, or specify your own CMK)
- Automatic rotation support (Lambda function rotates the secret value; KMS re-encrypts)
- Cross-account access: share secrets cross-account using resource policy + CMK key policy

### Systems Manager Parameter Store
- **Standard parameters**: free, max 4KB, no advanced features
- **SecureString type**: uses KMS to encrypt the parameter value
  - Default: uses `aws/ssm` AWS managed key
  - Custom: specify your own CMK ARN
- `GetParameter` with `WithDecryption=true` triggers KMS `Decrypt` call

---

## Key Limits and Quotas

| Resource | Limit |
|---|---|
| KMS API request rate (GenerateDataKey) | 30,000 requests/second (default, varies by region) |
| CMKs per account per region | 100,000 (soft limit) |
| Key aliases per CMK | 1 per key (but one alias can point to any key) |
| Key policies per CMK | 1 (max 32KB) |
| Grants per CMK | 50,000 |
| Max data size for direct Encrypt/Decrypt | 4 KB (4,096 bytes) |
| Key deletion waiting period | 7–30 days |

---

## Common Exam Traps

- **KMS is FIPS 140-2 Level 2**, not Level 3 — CloudHSM is Level 3. Never confuse these.
- **Cannot auto-rotate asymmetric CMKs or imported key material** — manual rotation only
- **AWS managed keys cannot be used cross-account** in key policies — only customer managed keys support cross-account
- **Key deletion has a 7–30 day mandatory waiting period** — cannot be immediate; data encrypted with a deleted key is permanently lost
- **Grants bypass IAM policies** — they are attached directly to the key and authorize operations independently of IAM
- **Rotation does not change the key ARN** — applications keep working; old material is retained for decryption
- **EBS encryption must be set at creation** — you cannot encrypt an existing volume; use the snapshot-copy-restore workflow
- **RDS encryption must be set at creation** — same rule; use snapshot-copy-restore for existing instances
- **S3 SSE-C requires the customer to provide the key on EVERY request** — AWS never stores SSE-C keys
- **S3 Bucket Keys reduce KMS costs** by generating DEKs at the bucket level rather than per-object — enable for high-throughput S3 workloads
- **CloudHSM: if you lose the HSM credentials, AWS cannot recover your keys** — maintain backup HSM and credentials securely
- **Multi-Region keys share the same key material** but each region has its own ARN — they are NOT the same key object, just the same material
- **KMS does not store the plaintext DEK** — the encrypted DEK is returned to you; KMS only decrypts it when you call `Decrypt`
- **`aws/service` keys (AWS managed) auto-rotate every 3 years** (changed from 1 year in 2023 for new keys) — customer managed keys rotate annually if enabled
