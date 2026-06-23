---
title: "S3 Core & Storage Classes"
order: 0
topicTitle: "Amazon S3"
topicDomain: "resilient"
topicService: "S3"
topicOrder: 5
topicSummary: "S3 storage classes, lifecycle, versioning, replication, encryption, and access control — the most feature-rich AWS service on the exam."
topicTags: ["s3", "storage-classes", "lifecycle", "versioning", "replication", "encryption"]
---

## S3 Fundamentals

Amazon S3 is an **object storage** service — not block storage, not file storage. Objects are stored in **buckets**, and each object is accessed by a **key** (the full path, e.g., `folder/subfolder/file.txt`). S3 has a flat namespace internally; folders are a UI abstraction over key prefixes.

### Bucket Basics

| Property | Detail |
|---|---|
| Naming | Globally unique across all AWS accounts and regions |
| Region | Defined at bucket creation; data does NOT leave region unless explicitly configured |
| Name rules | 3–63 chars, lowercase, letters/numbers/hyphens, no underscores, no uppercase, no IP-format |
| Max buckets | 100 per account (soft limit; can request increase to 1,000) |
| Versioning | Must be explicitly enabled; once enabled cannot be fully disabled (only suspended) |

### Object Basics

| Property | Detail |
|---|---|
| Max object size | 5 TB |
| Max single PUT | 5 GB |
| Multipart upload | Recommended above 100 MB; **required above 5 GB** |
| Max tags per object | 10 |
| Durability | **11 nines (99.999999999%)** — applies to ALL storage classes |
| Object count | Unlimited |

> **Exam trap:** Durability is 11 nines for every storage class. Availability varies by class. Never confuse the two on exam questions.

---

## Storage Classes — Full Comparison

| Storage Class | Availability | AZs | Min Duration | Min Billable Size | Retrieval Fee | Use Case |
|---|---|---|---|---|---|---|
| **S3 Standard** | 99.99% | >= 3 | None | None | None | Frequently accessed data |
| **Intelligent-Tiering** | 99.9% (IA tier) | >= 3 | None | None | None | Unknown/changing access patterns |
| **Standard-IA** | 99.9% | >= 3 | 30 days | 128 KB | Per-GB | Infrequent, rapid retrieval |
| **One Zone-IA** | 99.5% | 1 | 30 days | 128 KB | Per-GB | Infrequent, non-critical, rapid retrieval |
| **Glacier Instant Retrieval** | 99.9% | >= 3 | 90 days | 128 KB | Per-GB | Archive, millisecond retrieval |
| **Glacier Flexible Retrieval** | 99.99% | >= 3 | 90 days | 40 KB | Per-GB | Archive, flexible retrieval times |
| **Glacier Deep Archive** | 99.99% | >= 3 | 180 days | 40 KB | Per-GB | Long-term archive, cheapest storage |

### Intelligent-Tiering Details

Intelligent-Tiering auto-moves objects between tiers based on access patterns. There is a **monitoring and automation fee of $0.0025 per 1,000 objects per month**.

| Tier | Access Pattern | Retrieval Time |
|---|---|---|
| Frequent Access | Accessed recently | Milliseconds |
| Infrequent Access | Not accessed for 30 days | Milliseconds |
| Archive Instant Access | Not accessed for 90 days | Milliseconds |
| Archive Access | Not accessed for 90–180 days (opt-in) | Minutes |
| Deep Archive Access | Not accessed for 180+ days (opt-in) | Hours |

- No retrieval fee for automatic tier transitions
- Archive and Deep Archive tiers are **opt-in** — must be explicitly enabled
- Objects smaller than 128 KB are never moved to IA tiers (monitoring fee exceeds savings)

### Glacier Flexible Retrieval — Retrieval Tiers

| Tier | Time | Cost |
|---|---|---|
| Expedited | 1–5 minutes | Highest per-GB |
| Standard | 3–5 hours | Medium |
| Bulk | 5–12 hours | Lowest (often free) |

### Glacier Deep Archive — Retrieval Times

| Tier | Time |
|---|---|
| Standard | Up to 12 hours |
| Bulk | Up to 48 hours |

> **Exam trap:** One Zone-IA stores data in a **single AZ**. If that AZ is destroyed, data is permanently lost. Use only for re-creatable data such as thumbnail caches — never for primary backups.

> **Exam trap:** Standard-IA and One Zone-IA both charge a **minimum 30-day storage fee** and a **minimum 128 KB billing size**. Storing a 1 KB file for 1 day still incurs 30 days x 128 KB cost.

> **Exam trap:** Glacier Flexible Retrieval and Deep Archive have a 40 KB minimum billable size, not 128 KB.

---

## Lifecycle Rules

Lifecycle rules automate transitioning objects between storage classes or expiring (deleting) them. Rules are defined at the bucket level and applied on a schedule.

### Types of Actions

| Action Type | What It Does |
|---|---|
| **Transition actions** | Move objects to a cheaper storage class after N days |
| **Expiration actions** | Permanently delete objects, delete markers, or incomplete multipart uploads after N days |

### Lifecycle Transition Constraints

```
S3 Standard  --(min 30 days)-->  Standard-IA or One Zone-IA
                                          |
                              (min 30 days in IA tier)
                                          |
                                   Glacier classes
```

- Objects must remain in S3 Standard for **at least 30 days** before transitioning to Standard-IA or One Zone-IA
- Objects must stay in Standard-IA/One Zone-IA for **at least 30 days** before moving to Glacier
- You can transition from Standard directly to Glacier Instant/Flexible/Deep Archive (skipping IA) — only the 30-day Standard wait applies
- Transitions are **one-way** down the cost ladder; lifecycle rules cannot promote objects to a higher tier

### Lifecycle Rule Scope Filters

- Apply to **entire bucket**, specific **prefixes** (e.g., `logs/`), specific **object tags**, or a combination
- Manage **current versions** and **noncurrent versions** separately when versioning is enabled
- Automatically expire **delete markers** when no noncurrent versions remain
- Abort incomplete **multipart uploads** after N days (saves storage costs)

### Lifecycle Rule — Noncurrent Version Management

When versioning is enabled, lifecycle rules can:
- Transition noncurrent versions to cheaper classes after N days
- Expire (permanently delete) noncurrent versions after N days
- Keep only the N most recent noncurrent versions (rest are automatically deleted)

---

## Versioning

Versioning preserves, retrieves, and restores every version of every object in a bucket.

### Key Behavior

| Behavior | Detail |
|---|---|
| Enable | Must be explicitly enabled per bucket |
| Once enabled | Cannot be fully disabled — only **suspended** |
| Suspension | New uploads get version ID `null`; existing versions are preserved |
| Delete without version ID | Adds a **delete marker** — object appears deleted, data is preserved |
| Permanent delete | Specify the exact version ID to permanently delete a specific version |
| Objects before versioning | Have version ID `null` |

### Delete Markers

- A delete marker is a zero-byte placeholder with its own version ID
- Makes the object appear deleted when accessed without specifying a version
- To "undelete" an object: delete the delete marker (specify its version ID)
- Delete markers accumulate over time; clean them up with lifecycle expiration rules

### MFA Delete

MFA Delete adds an extra layer of protection for versioned buckets, requiring multi-factor authentication for sensitive operations.

| Property | Detail |
|---|---|
| Requires | Root account credentials + physical/virtual MFA device code |
| Protects | Permanently deleting a specific version, suspending versioning |
| Does NOT require MFA | Uploading new versions, adding delete markers (soft deletes) |
| Who can enable/disable | Only the **root account** |
| How to configure | AWS CLI or SDK only — **not available in the console** |

> **Exam trap:** MFA Delete is only needed for *permanent* deletion of versioned objects or changing the versioning state of the bucket. Regular deletes (adding delete markers) do not require MFA.

> **Exam trap:** Suspending versioning does NOT delete existing versions. Existing versions are retained forever until explicitly deleted.

---

## Replication

S3 replication asynchronously copies objects from a source bucket to one or more destination buckets.

### Cross-Region Replication (CRR) vs Same-Region Replication (SRR)

| Feature | CRR | SRR |
|---|---|---|
| Destination | Different AWS region | Same AWS region |
| Use cases | Low-latency global access, compliance, disaster recovery | Log aggregation, test/prod sync, replication between accounts in same region |
| Cross-account | Supported | Supported |

### Replication Requirements

| Requirement | Detail |
|---|---|
| Versioning | Must be enabled on **both** source and destination buckets |
| Retroactive | **NOT retroactive** — only objects created or modified after enabling replication |
| Existing objects | Use **S3 Batch Replication** to replicate pre-existing objects |
| IAM role | S3 must have an IAM role with read on source and write on destination |
| Cross-account | Add a bucket policy on the destination granting the source account's IAM role write access |

### What IS and IS NOT Replicated

| Replicated by Default | NOT Replicated by Default |
|---|---|
| New object versions | Objects existing before replication was enabled |
| Object metadata and tags | Delete markers (must opt-in via "Replicate delete markers") |
| ACLs | Permanent deletions of specific version IDs |
| Objects encrypted with SSE-S3 or SSE-KMS | Objects encrypted with SSE-C |
| — | Lifecycle rule actions (lifecycle is bucket-level config, not object-level data) |

> **Exam trap:** Delete markers are NOT replicated by default. You must explicitly enable "Replicate delete markers" in the replication configuration. Permanent version deletions are NEVER replicated — this is by design to prevent accidental mass deletion cascading across regions.

> **Exam trap:** Replication is not transitive. Bucket A replicates to B, B replicates to C — objects from A do NOT automatically appear in C.

### Replication Time Control (RTC)

- SLA: 99.99% of objects replicated within **15 minutes**
- Additional cost; enables replication metrics and EventBridge events
- Use when compliance or tight RPO requires bounded replication lag

---

## Encryption

### Server-Side Encryption (SSE) Options

| Type | Key Managed By | Request Header | HTTPS Required | Additional Cost | Audit Trail |
|---|---|---|---|---|---|
| **SSE-S3** | AWS (S3 service) | `x-amz-server-side-encryption: AES256` | No | None | No |
| **SSE-KMS** | AWS KMS (CMK) | `x-amz-server-side-encryption: aws:kms` | No | KMS API call per object | Yes (CloudTrail) |
| **SSE-C** | Customer (key sent per request) | Key + MD5 in request headers | **Yes, mandatory** | None | No |
| **CSE** | Customer (before upload) | N/A | Recommended | None | No |

### SSE-S3 Details

- AES-256 encryption
- AWS manages and rotates keys transparently
- **Default encryption for all new S3 buckets since January 2023**
- No CloudTrail audit trail for key usage
- No additional cost beyond standard S3 storage pricing

### SSE-KMS Details

- Uses AWS KMS Customer Managed Keys (CMK) or the AWS managed key `aws/s3`
- Every object encrypt and every object decrypt = 1 KMS API call
- At high request rates, KMS calls **can hit service quotas and throttle S3 operations**
- CloudTrail records every KMS Decrypt call — full audit trail of who accessed what and when
- Key policies can restrict access: deny specific IAM users/roles from decrypting
- Cross-account access: grant the other account permissions on the KMS key

> **Exam trap:** SSE-KMS can cause throttling at high request rates because every GET triggers a KMS Decrypt API call. Solution: enable **S3 Bucket Keys** to reduce KMS calls by up to 99%.

### S3 Bucket Keys (SSE-KMS Optimization)

- S3 generates a short-lived bucket-level data key from KMS
- Individual objects are encrypted using that bucket key locally, not via direct KMS calls
- **Reduces KMS API calls by approximately 99%**, lowering both cost and throttling risk
- Enabled per-bucket; applies to new objects only after activation
- CloudTrail will still show KMS activity but far less frequently

### SSE-C Details

- Customer provides the encryption key with every PUT and GET request
- AWS uses the key to encrypt or decrypt, then discards it immediately — never stored
- Key is included as a base64-encoded HTTP header alongside its MD5 checksum for integrity
- HTTPS is **mandatory** (sending a key in plaintext HTTP headers would expose it)
- If you lose the key, the data is permanently unrecoverable — AWS cannot help

### Client-Side Encryption (CSE)

- Data is encrypted by the client before it is uploaded to S3
- S3 stores and returns encrypted bytes; it has no knowledge of the plaintext
- Client is responsible for key management and encryption/decryption logic
- Use when regulatory requirements demand end-to-end encryption under full customer control

### Bucket Default Encryption

- Set a default encryption method at the bucket level
- All new objects use this method unless the PUT request specifies a different method
- To **enforce** encryption: use a **bucket policy** that denies PUTs lacking the encryption header

**Bucket policy to enforce SSE-S3:**
```json
{
  "Effect": "Deny",
  "Principal": "*",
  "Action": "s3:PutObject",
  "Resource": "arn:aws:s3:::my-bucket/*",
  "Condition": {
    "StringNotEquals": {
      "s3:x-amz-server-side-encryption": "AES256"
    }
  }
}
```

**Bucket policy to enforce SSE-KMS:**
```json
{
  "Effect": "Deny",
  "Principal": "*",
  "Action": "s3:PutObject",
  "Resource": "arn:aws:s3:::my-bucket/*",
  "Condition": {
    "StringNotEquals": {
      "s3:x-amz-server-side-encryption": "aws:kms"
    }
  }
}
```

> **Exam trap:** Default encryption is a convenience feature. A bucket policy with a `Deny` condition on unencrypted uploads is what actually *enforces* encryption. Without the bucket policy, clients can still upload unencrypted objects by explicitly specifying no encryption in the PUT request.

---

## Object Lock (WORM)

Object Lock enables **Write Once Read Many (WORM)** protection. Requires a **versioning-enabled** bucket; cannot be applied to an existing non-versioned bucket.

### Retention Modes

| Mode | Who Can Override | Retention Period Shortening | Use Case |
|---|---|---|---|
| **Compliance** | No one — not even root account | Not allowed | SEC Rule 17a-4, FINRA, strict regulatory mandates |
| **Governance** | Users with `s3:BypassGovernanceRetention` permission | Allowed for authorized users | Internal WORM with an administrative override capability |

### Retention Period Behavior

- Object is protected from deletion or overwrite until the retention period expires
- In **Compliance mode**: retention period cannot be shortened by anyone
- In **Governance mode**: users with the `s3:BypassGovernanceRetention` IAM permission can shorten, extend, or remove retention

### Legal Hold

| Property | Detail |
|---|---|
| Duration | No expiry date — active until explicitly removed |
| Independence | Fully independent of retention mode and retention period |
| Permission to set/remove | `s3:PutObjectLegalHold` |
| Use case | Litigation holds; protect specific object versions during active investigation |

> **Exam trap:** An object can have both a retention period AND a legal hold simultaneously. The object cannot be deleted until **both** the retention period has expired AND the legal hold has been removed.

> **Exam trap:** Object Lock must be enabled at bucket creation time. You cannot enable it on an existing bucket without contacting AWS Support.

---

## Event Notifications

S3 can trigger notifications when objects are created, deleted, restored, replicated, and more.

| Destination | Setup Requirement | Notes |
|---|---|---|
| **SQS** | SQS resource policy granting S3 access | Fan-out via SQS; durable message queue |
| **SNS** | SNS resource policy granting S3 access | Pub/sub fan-out to multiple subscribers |
| **Lambda** | Lambda resource policy granting S3 access | Direct function invocation |
| **EventBridge** | No extra permissions needed | Most flexible; all events, advanced filtering |

### EventBridge Advantages Over Native Notifications

- Receives **all S3 events** (native notifications support a limited subset)
- Advanced filtering by key prefix, suffix, object metadata, size, and more
- Route to 18+ AWS services as targets simultaneously
- Event archive and replay capability
- Schema discovery for event structure

> **Exam trap:** If you need to fan out a single S3 event to multiple destinations, use **EventBridge** routing to multiple targets, or use **SNS** with multiple subscriptions. Native S3 notifications can only send one event to one destination per event type per notification configuration.

---

## Key Numbers & Limits Cheat Sheet

| Item | Value |
|---|---|
| Max buckets per account (soft) | 100 (requestable to 1,000) |
| Max object size | 5 TB |
| Max single PUT size | 5 GB |
| Multipart upload required above | 5 GB |
| Multipart upload recommended above | 100 MB |
| Max object tags | 10 |
| Durability (all classes) | 99.999999999% (11 nines) |
| Standard availability | 99.99% |
| Standard-IA minimum storage charge | 30 days |
| Standard-IA minimum size billing | 128 KB |
| One Zone-IA minimum storage charge | 30 days |
| Glacier Instant Retrieval minimum storage | 90 days |
| Glacier Flexible Retrieval minimum storage | 90 days |
| Glacier Deep Archive minimum storage | 180 days |
| Glacier Flexible Expedited retrieval time | 1–5 minutes |
| Glacier Flexible Standard retrieval time | 3–5 hours |
| Glacier Flexible Bulk retrieval time | 5–12 hours |
| Glacier Deep Archive Standard retrieval | 12 hours |
| Glacier Deep Archive Bulk retrieval | 48 hours |
| Intelligent-Tiering monitoring fee | $0.0025 per 1,000 objects/month |
| S3 PUT/COPY/POST/DELETE rate | 3,500 requests/sec/prefix |
| S3 GET/HEAD rate | 5,500 requests/sec/prefix |
| Replication Time Control SLA | 99.99% within 15 minutes |

---

## Exam Decision Framework — Which Storage Class?

| Scenario | Answer |
|---|---|
| Frequently accessed, performance-critical | S3 Standard |
| Unknown or unpredictable access patterns | Intelligent-Tiering |
| Infrequently accessed, must retrieve in milliseconds, multiple AZs | Standard-IA |
| Infrequently accessed, single AZ OK, non-critical data | One Zone-IA |
| Archive with millisecond retrieval (quarterly access) | Glacier Instant Retrieval |
| Archive, hour-level wait acceptable, cost-sensitive | Glacier Flexible Retrieval |
| Long-term regulatory archive, 12h+ retrieval acceptable | Glacier Deep Archive |
| Need to protect against accidental deletes | Enable Versioning |
| Need WORM for SEC/FINRA compliance | Object Lock — Compliance mode |
| Need WORM with admin override capability | Object Lock — Governance mode |
| Litigation hold on specific objects | Object Lock — Legal Hold |
| DR across AWS regions | Cross-Region Replication (CRR) |
| Aggregate logs from multiple buckets or accounts | Same-Region Replication (SRR) |
| Enforce that all uploads use encryption | Bucket policy denying unencrypted PUTs |
| Full audit trail of who accessed which data | SSE-KMS + CloudTrail |
| Customer controls keys, AWS must never store them | SSE-C |
| End-to-end encryption under customer control | Client-Side Encryption (CSE) |

---

## Common Exam Traps — Summary

1. **Durability vs Availability:** Durability is 11 nines for all classes. Availability ranges from 99.5% (One Zone-IA) to 99.99% (Standard, Glacier classes).
2. **One Zone-IA is single AZ:** Data can be permanently lost if the AZ fails. Never for irreplaceable data.
3. **MFA Delete = root only:** Only the root account can enable/disable MFA Delete. Only needed for permanent deletions.
4. **Versioning once enabled:** Can only be *suspended*, never fully disabled. Existing versions survive suspension.
5. **Replication is not retroactive:** Objects existing before replication was configured are NOT replicated. Use S3 Batch Replication for existing objects.
6. **Delete markers not replicated by default:** Must explicitly opt-in when creating the replication rule.
7. **SSE-C requires HTTPS:** The key is sent as an HTTP header; plaintext HTTP would expose it.
8. **SSE-KMS can throttle:** High-volume workloads can hit KMS service quotas. Use S3 Bucket Keys to reduce calls by ~99%.
9. **Default encryption != enforced encryption:** Use a bucket policy with `Deny` on unencrypted PUTs to actually enforce it.
10. **Object Lock requires versioning:** Cannot enable Object Lock without versioning. Must be set at bucket creation.
11. **Lifecycle 30-day minimum:** Objects need 30 days in Standard before transitioning to IA, and 30 days in IA before moving to Glacier.
12. **Minimum billing durations:** Standard-IA = 30 days, Glacier Instant/Flexible = 90 days, Deep Archive = 180 days.
13. **EventBridge for all events and multi-target:** Native S3 notifications have limited event types and single-destination per config.
14. **Replication is not transitive:** A replicates to B, B replicates to C — A's objects do not automatically reach C.
15. **Multipart upload above 5 GB is mandatory:** The API will reject single PUTs larger than 5 GB.
