---
id: "perf-040"
domain: "performant"
service: "S3"
difficulty: "medium"
type: "multi"
options:
  A: "Use S3 multipart upload to upload the file in parallel parts and improve upload throughput."
  B: "Enable S3 Requester Pays to shift network transfer costs to the analytics team's account."
  C: "Use S3 byte-range fetches to download specific portions of the file in parallel for faster reads."
  D: "Enable S3 Intelligent-Tiering to automatically move large files to cheaper storage classes."
  E: "Enable S3 Transfer Acceleration on the bucket to use CloudFront edge locations for both upload and download."
answer: ["A", "C"]
tags: ["s3", "multipart-upload", "byte-range-fetches", "throughput", "large-objects"]
---

A data engineering team works with individual log files that are each 50 GB in size stored in Amazon S3. Uploads of new files from their on-premises ingest servers take several hours, and downloads to the analytics cluster for processing are also slow. The team wants to maximize both upload and download throughput for these large files without changing the storage location. Select TWO techniques that DIRECTLY improve S3 throughput for large-object transfers.

### Explanation

**A is correct.** S3 multipart upload splits a large file into parts (5 MB to 5 GB each), uploads them in parallel across multiple connections, and then assembles the object. This saturates available network bandwidth by using concurrent uploads instead of a single sequential stream. For large files, multipart upload can dramatically reduce upload time and is required for objects larger than 5 GB (and recommended for all objects over 100 MB).

**C is correct.** S3 byte-range fetches allow a client to download specific byte ranges of an object in parallel using multiple concurrent HTTP GET requests with `Range` headers. For a 50 GB file, an analytics client can issue dozens of simultaneous range requests, each downloading a segment of the file concurrently, effectively parallelizing the download and maximizing throughput. This is the download counterpart to multipart upload.

**B is wrong** because S3 Requester Pays shifts billing for data transfer and request costs to the requester — it is a cost management feature, not a performance feature. It does not change network routing, transfer protocols, or throughput characteristics.

**D is wrong** because S3 Intelligent-Tiering automatically moves objects between access tiers (Frequent, Infrequent, Archive) based on access patterns to reduce storage cost. It has no effect on upload or download throughput. Moving a file to a cheaper tier does not make transferring it faster.

**E is wrong** because while S3 Transfer Acceleration does improve upload throughput for geographically distant clients by routing through CloudFront edge locations, the question specifies "on-premises ingest servers" without indicating significant geographic distance from the S3 bucket Region. More importantly, Transfer Acceleration does not improve download speeds for the analytics cluster, whereas byte-range fetches improve both parallel download performance and work regardless of geography.
