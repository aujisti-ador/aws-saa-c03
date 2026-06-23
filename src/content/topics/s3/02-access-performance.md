---
title: "S3 Access Control & Performance"
order: 1
---

## Access Control Overview

S3 access control uses a layered model. Multiple controls can be active at the same time, and AWS evaluates them in a specific order. Understanding precedence is critical for the exam.

### Evaluation Order (from highest to lowest precedence)

```
1. Block Public Access (account-level)
2. Block Public Access (bucket-level)
3. Organization SCPs (if applicable)
4. IAM identity-based policies
5. Bucket policies (resource-based)
6. ACLs (object-level or bucket-level, legacy)
```

An **explicit Deny** at any layer overrides all Allows. Block Public Access settings override bucket policies and ACLs even if those policies explicitly allow public access.

---

## Block Public Access

Block Public Access is the primary safeguard against accidental public exposure. It can be set at the **AWS account level** (applies to all buckets) or at the **individual bucket level**.

### The Four Settings

| Setting | What It Blocks |
|---|---|
| **BlockPublicAcls** | Prevents adding public ACLs to the bucket or objects; existing public ACLs are not enforced |
| **IgnorePublicAcls** | Ignores all public ACLs on the bucket and its objects (existing public ACLs have no effect) |
| **BlockPublicPolicy** | Prevents bucket policies that grant public access (s3:PutBucketPolicy is rejected if policy allows public access) |
| **RestrictPublicBuckets** | Restricts access to buckets with public policies to only AWS services and authorized users within the account |

### Key Rules

- All four settings are **enabled by default** for new buckets created after April 2023
- To allow any form of public access: disable the relevant setting at **both** the account level AND the bucket level
- Account-level Block Public Access **overrides** bucket-level settings — if account level is on, bucket-level changes have no effect
- Even bucket owners access is restricted to just within-account AWS services when RestrictPublicBuckets is active

> **Exam trap:** You cannot make a bucket public by modifying only the bucket policy if Block Public Access is enabled at the **account level**. You must disable Block Public Access at the account level first.

> **Exam trap:** The four settings are independent. `BlockPublicAcls` does not affect bucket policies. `BlockPublicPolicy` does not affect ACLs. Check which mechanism is being used in the scenario.

---

## Bucket Policies vs IAM Policies

Understanding when to use bucket policies versus IAM policies is a frequent exam theme.

| Aspect | Bucket Policy | IAM Policy |
|---|---|---|
| Type | Resource-based (attached to the bucket) | Identity-based (attached to IAM user/role/group) |
| Language | JSON with S3-specific conditions | JSON (same IAM policy language) |
| Scope | Applies to the bucket and its objects | Applies to the identity (user/role) |
| Cross-account | Supported natively | Requires AssumeRole across accounts |
| Best for | Granting access to specific buckets to anyone (including anonymous) | Granting access to many S3 resources for a specific identity |

### Cross-Account Access Patterns

| Pattern | Mechanism | Notes |
|---|---|---|
| Account B user accesses Account A bucket | Bucket policy on Account A bucket granting Account B | No role assumption needed if bucket policy allows |
| Account B user assumes role in Account A | IAM role in Account A with S3 permissions | Cross-account AssumeRole; more secure, more control |
| Same-account IAM user accesses bucket | IAM policy OR bucket policy (either works) | AWS allows if EITHER grants access |

> **Exam trap:** Within the **same account**, an IAM user is allowed access if their IAM policy allows it OR if the bucket policy allows it (no explicit deny elsewhere). Across accounts, the **destination bucket policy must explicitly grant access** in addition to the IAM policy in the source account.

### Bucket Policy Principal Examples

**Grant access to specific IAM user:**
```json
{
  "Principal": {"AWS": "arn:aws:iam::123456789012:user/alice"}
}
```

**Grant access to all principals (public):**
```json
{
  "Principal": "*"
}
```

**Grant access to CloudFront OAC:**
```json
{
  "Principal": {"Service": "cloudfront.amazonaws.com"},
  "Condition": {
    "StringEquals": {
      "AWS:SourceArn": "arn:aws:cloudfront::123456789012:distribution/ABCDEF"
    }
  }
}
```

---

## Access Control Lists (ACLs)

ACLs are a legacy access control mechanism. For the exam, know they exist and when they matter, but modern setups disable them.

| Property | Detail |
|---|---|
| Default | **Disabled by default** on new buckets (Object Ownership = Bucket owner enforced) |
| Scope | Can be set at bucket level or individual object level |
| Granularity | Coarser than bucket policies — limited to READ, WRITE, READ_ACP, WRITE_ACP, FULL_CONTROL |
| Cross-account | Can grant access to other AWS accounts (by canonical user ID or email) |
| When needed | Legacy workflows; some third-party tools; server access logging destination |

### Object Ownership Setting

| Setting | ACL Behavior |
|---|---|
| **Bucket owner enforced** (default) | ACLs disabled; bucket owner owns all objects regardless of who uploaded |
| **Bucket owner preferred** | Bucket owner owns objects uploaded with `bucket-owner-full-control` canned ACL |
| **Object writer** | Object uploader owns the object; ACLs enabled |

> **Exam trap:** ACLs are **disabled by default** on new buckets. A question asking about cross-account access should use bucket policies or IAM roles, not ACLs, unless the question specifically mentions ACLs or legacy workflows.

---

## Presigned URLs

Presigned URLs provide time-limited, authenticated access to private S3 objects without changing bucket permissions.

### Key Properties

| Property | Detail |
|---|---|
| Signature | Signed with the credentials of the IAM user or role generating the URL |
| Default expiry | 3,600 seconds (1 hour) |
| Max expiry (SDK/CLI) | 7 days (604,800 seconds) |
| Max expiry (console) | 12 hours |
| Operations | GET (download) and PUT (upload) |
| Permissions | URL inherits the permissions of the signing IAM identity at the time the URL is **used** |

### Use Cases

- Allow unauthenticated users to temporarily download a private file
- Allow users to upload directly to S3 without exposing AWS credentials
- Share a private file with a partner for a limited time
- Pre-upload URLs for user-generated content

> **Exam trap:** Presigned URL access depends on the IAM credentials of the **signer** at the time the URL is **used**. If the IAM user is deleted or their permissions are revoked after signing but before the URL expires, the URL will stop working immediately.

> **Exam trap:** Expiry of a presigned URL is NOT managed by S3 — it is derived from the signing credentials and the expiration timestamp embedded in the URL. The URL will not work after expiry even if the object still exists.

---

## S3 Access Points

Access Points simplify managing access to shared datasets with many different consumers, each needing different permissions.

### Key Concepts

| Property | Detail |
|---|---|
| Relationship | Each access point is attached to one bucket |
| Policy | Each access point has its own access point policy (similar to bucket policy) |
| Hostname | Each access point gets a unique hostname (ARN-based) |
| VPC restriction | Access point can be restricted to a specific VPC only |
| Effective access | Access = access point policy AND bucket policy (bucket must delegate to access points) |

### VPC-Restricted Access Points

- Configure the access point with a VPC condition: `aws:SourceVpc` or `aws:SourceVpce`
- Traffic never leaves the VPC; accessed via a VPC endpoint for S3
- Ideal for EC2 instances that should only access a specific prefix, not the whole bucket

### Access Points vs Bucket Policy

- Without access points: one bucket policy managing access for all teams → becomes complex at scale
- With access points: each team gets their own access point with its own policy → independently manageable
- Bucket policy only needs to delegate: "grant access to any request coming through an access point"

```json
{
  "Principal": "*",
  "Action": "s3:*",
  "Resource": ["arn:aws:s3:::my-bucket", "arn:aws:s3:::my-bucket/*"],
  "Condition": {
    "StringEquals": {
      "s3:DataAccessPointAccount": "123456789012"
    }
  }
}
```

---

## S3 Object Lambda

S3 Object Lambda allows you to transform data returned by S3 GET requests on the fly using a Lambda function — without creating or storing modified versions.

### How It Works

```
Client  -->  S3 Object Lambda Access Point  -->  Lambda Function  -->  S3 Standard Access Point  -->  S3 Bucket
                                                          |
                                               Transform response
                                               (redact, convert, enrich)
```

### Use Cases

| Use Case | Example |
|---|---|
| Data redaction | Remove PII fields (SSN, email) before returning to analytics app |
| Format conversion | Convert XML to JSON on the fly |
| Image resizing | Resize/watermark images without storing multiple copies |
| Data enrichment | Augment objects with data from DynamoDB or RDS |
| Access control | Filter rows in a CSV based on the requester's identity |

> **Exam trap:** Object Lambda requires an **S3 Object Lambda Access Point** AND an underlying **standard S3 Access Point**. You cannot attach a Lambda function directly to a bucket.

---

## Performance

S3 is designed for massive parallelism. Performance scales linearly with the number of prefixes used.

### Request Rate Limits (Per Prefix)

| Operation | Rate |
|---|---|
| PUT / COPY / POST / DELETE | **3,500 requests/second/prefix** |
| GET / HEAD | **5,500 requests/second/prefix** |

A "prefix" is the path component before the object name. Using multiple prefixes multiplies throughput:
- 2 prefixes = 7,000 PUT/s and 11,000 GET/s
- 4 prefixes = 14,000 PUT/s and 22,000 GET/s

> **Exam trap:** Old guidance (pre-2018) recommended randomizing prefix names to avoid hot partitions. This is **no longer necessary** — S3 auto-partitions based on usage patterns. Prefix randomization is outdated advice.

### Multipart Upload

| Property | Detail |
|---|---|
| Recommended above | 100 MB |
| Required above | **5 GB** |
| Part size | 5 MB minimum (except last part), 5 GB maximum |
| Max parts | 10,000 |
| Parallel upload | Parts uploaded in parallel — higher throughput |
| Resume on failure | Only the failed part needs to be retried, not the full object |
| Auto-enabled | High-level SDKs (e.g., boto3 TransferConfig) enable multipart automatically |
| Cleanup | Incomplete multipart uploads consume storage; use lifecycle rule to abort them |

### S3 Transfer Acceleration

- Uses **CloudFront edge locations** as upload entry points
- Data travels from client to nearest edge location over the internet, then to S3 bucket over AWS backbone (faster)
- Compatible with multipart upload
- Additional per-GB transfer cost
- Test tool: `s3-accelerate-dualstack.amazonaws.com` speed comparison tool
- URL format: `bucket-name.s3-accelerate.amazonaws.com`

> **Exam trap:** Transfer Acceleration is for **uploads TO S3**, not for downloads FROM S3. For faster downloads, use CloudFront as a CDN in front of S3.

### Byte-Range Fetches (Parallel Downloads)

- Request specific byte ranges of an object in parallel using the `Range` HTTP header
- Each range is a separate GET request; download parts concurrently
- Dramatically improves download throughput for large objects
- Also useful for partial reads — e.g., reading only the header of a large Parquet file
- Does NOT require any S3 configuration — purely client-side technique

### S3 Select

- **Server-side filtering** using SQL-like expressions
- Supported formats: CSV, JSON, Parquet (with optional GZIP/BZIP2 compression for CSV/JSON)
- S3 filters data before returning it; only matching rows/fields are transferred
- Reduces data transfer by **up to 400%** compared to downloading the full object and filtering client-side
- Use when: you only need a subset of rows/columns from a large object

> **Exam trap:** S3 Select works at the **object level** — you query a single object. For querying across multiple objects, use **Amazon Athena** (which uses S3 Select under the hood but handles multiple files and has a full SQL engine).

---

## S3 Requester Pays

By default, the bucket owner pays for all storage and data transfer. With Requester Pays enabled:

| Property | Detail |
|---|---|
| Who pays | **Requester** pays for data transfer and request costs |
| Who pays for storage | Bucket owner still pays for storage |
| Authentication | Requester must be an **authenticated AWS user** (anonymous access not allowed) |
| Header | Requester must include `x-amz-request-payer: requester` in the request |
| Use case | Public datasets where the data provider wants to share data without bearing transfer costs |

---

## Static Website Hosting

S3 can serve static websites (HTML, CSS, JS, images) without a web server.

| Property | Detail |
|---|---|
| Enable | S3 console > Properties > Static website hosting |
| Index document | Required (e.g., `index.html`) |
| Error document | Optional (e.g., `error.html`) |
| URL format | `bucket-name.s3-website-region.amazonaws.com` OR `bucket-name.s3-website.region.amazonaws.com` |
| Public access | Bucket must have public read access (bucket policy + Block Public Access disabled) |
| HTTPS | **NOT natively supported** — use CloudFront with an ACM certificate in front of S3 |
| Custom domain | Supported via Route 53 ALIAS or CNAME pointing to the S3 website endpoint or CloudFront |

> **Exam trap:** S3 static website hosting does **not** support HTTPS natively. The S3 website endpoint is HTTP only. To serve over HTTPS, put CloudFront in front with an ACM certificate. The CloudFront-to-S3 connection can use the S3 REST endpoint (not the website endpoint) securely.

> **Exam trap:** The S3 website endpoint URL uses `s3-website` (with a hyphen), not `s3` — `bucket.s3-website-us-east-1.amazonaws.com`. The REST endpoint uses `s3` — `bucket.s3.amazonaws.com`. These are different endpoints with different behaviors (e.g., the website endpoint supports index documents and error redirects; the REST endpoint does not).

---

## CORS (Cross-Origin Resource Sharing)

CORS is required when a web application hosted on one domain needs to request resources from an S3 bucket on a different domain.

### When CORS Is Needed

```
User's browser
      |
      |-- Loads web app from: https://www.example.com
      |
      |-- Web app makes JS request to: https://my-bucket.s3.amazonaws.com/image.jpg
                                          ^
                              Different origin = CORS applies
```

### CORS Configuration on S3

CORS is configured on the **S3 bucket** being accessed (the one serving the cross-origin resource). The bucket returns the appropriate CORS headers to the browser.

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT"],
    "AllowedOrigins": ["https://www.example.com"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

> **Exam trap:** CORS is configured on the **bucket that receives the cross-origin request** (the S3 resource bucket), NOT on the origin website. If the web app is on CloudFront and calls S3 directly, configure CORS on the S3 bucket.

---

## Exam Traps — Consolidated

| Trap | Correct Answer |
|---|---|
| ACLs are enabled by default | False — disabled by default on new buckets since 2023 |
| Block Public Access at bucket level is enough to block public access | False — account-level Block Public Access must also be reviewed |
| Presigned URL expiry is controlled by S3 | False — expiry is set in the URL signature by the signer |
| Transfer Acceleration speeds up downloads | False — it speeds up uploads using CloudFront edge nodes |
| S3 Select works across multiple objects | False — it queries a single object; use Athena for multi-object queries |
| Static website hosting supports HTTPS natively | False — use CloudFront + ACM for HTTPS |
| Cross-account access only needs an IAM policy in the source account | False — the destination bucket policy must also grant access |
| Versioning can be fully disabled | False — once enabled, it can only be suspended |
| Block Public Access at bucket level overrides account-level | False — account-level setting always wins; bucket-level cannot override it |
| Prefix randomization is still recommended for performance | False — S3 auto-partitions; randomization is outdated |

---

## Decision Framework

| Scenario | Solution |
|---|---|
| Allow third-party to upload to your bucket temporarily | Presigned URL (PUT) |
| Allow a web app to serve private S3 files to users | Presigned URL (GET) or CloudFront signed URL/cookie |
| Different teams need different access to different prefixes | S3 Access Points |
| Restrict bucket access to a specific VPC only | Access Point with VPC restriction |
| Transform S3 data on retrieval without storing modified copies | S3 Object Lambda |
| Improve upload speed from globally distributed clients | S3 Transfer Acceleration |
| Download a specific portion of a large file | Byte-Range Fetch |
| Query a subset of rows/columns from a large CSV in S3 | S3 Select |
| Query data across hundreds of S3 objects with SQL | Amazon Athena |
| Serve a static website from S3 with HTTPS | S3 static hosting + CloudFront + ACM |
| Share a large public dataset without paying for transfer | Requester Pays |
| Browser making cross-origin requests to S3 | Configure CORS on the S3 bucket |
| Enforce all uploads must use SSE-KMS | Bucket policy: Deny if `s3:x-amz-server-side-encryption` != `aws:kms` |
| Public read access to specific objects | Bucket policy with Principal `*` and Action `s3:GetObject` (requires BPA disabled) |
