---
id: "cost-059"
domain: "cost-optimized"
service: "S3"
difficulty: "medium"
type: "single"
options:
  A: "Use Amazon S3 Transfer Acceleration to reduce data transfer costs from the data lake to the processing cluster"
  B: "Use Amazon S3 Select to retrieve only the required columns and rows from S3 objects before sending data to the processing application"
  C: "Enable S3 Cross-Region Replication to copy data closer to the processing cluster"
  D: "Compress all S3 objects using gzip to reduce data transfer charges"
answer: ["B"]
tags: ["s3-select", "data-transfer", "cost-optimization", "s3"]
---

A company stores large CSV files (each 500 MB–2 GB) in Amazon S3 that contain 50 columns of sales transaction data. An analytics application running on EC2 queries these files but only needs 5 specific columns and records from the last 30 days. Currently the application downloads entire files and filters locally, resulting in high S3 data transfer and EC2 processing costs. Which solution reduces both data transfer and processing costs most effectively?

### Explanation

**B is correct.** Amazon S3 Select enables applications to retrieve only a subset of data from an S3 object using simple SQL expressions, filtering by column and row criteria server-side before the data leaves S3. By pushing the projection and filtering to S3, the application retrieves only the 5 needed columns and recent records instead of downloading entire 500 MB–2 GB files. This reduces data transfer bytes by up to 90%+ in typical column-sparse workloads, lowering both data transfer charges and EC2 compute needed to process the reduced payload.

**A is wrong** because S3 Transfer Acceleration uses CloudFront edge locations to speed up uploads to S3 over long distances. It actually costs more per GB transferred than standard S3 transfers and does not reduce the volume of data transferred — it only changes the routing path. For an internal EC2-to-S3 workload in the same Region, Transfer Acceleration provides no benefit.

**C is wrong** because Cross-Region Replication copies data to another Region, incurring CRR replication costs and inter-region data transfer fees. It addresses geographic access patterns, not the fundamental problem of retrieving too much data per query.

**D is wrong** because compressing objects with gzip reduces the stored size and download bytes, which helps. However, to use compressed files, the application must still download and decompress the entire object before filtering — it cannot efficiently access only specific columns without decompressing everything first. S3 Select natively supports querying gzip-compressed CSV files, so combining S3 Select with compression is even better, but compression alone does not solve column selectivity.
