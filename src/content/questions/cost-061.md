---
id: "cost-061"
domain: "cost-optimized"
service: "S3"
difficulty: "hard"
type: "single"
options:
  A: "Host the dataset in S3 Standard and enable S3 Requester Pays so that external researchers bear the data transfer costs"
  B: "Use S3 Cross-Region Replication to copy the dataset to each Region where researchers are located"
  C: "Move the dataset to S3 Glacier Deep Archive and require researchers to restore objects before downloading"
  D: "Enable S3 Transfer Acceleration on the bucket to reduce transfer fees for international researchers"
answer: ["A"]
tags: ["s3", "requester-pays", "data-transfer", "public-dataset", "cost"]
---

A government research institution hosts a publicly available 500 TB genomics dataset in Amazon S3. Thousands of external researchers worldwide download portions of the dataset monthly for analysis. The institution is paying tens of thousands of dollars per month in outbound data transfer fees and wants to eliminate or significantly reduce this cost. The dataset must remain easily accessible for researchers. Which solution best addresses this cost problem?

### Explanation

**A is correct.** S3 Requester Pays is a bucket configuration that shifts data transfer and request costs from the bucket owner to the requester. When enabled, requesters who access the bucket must have an AWS account and agree to pay the data transfer and request charges. This is the standard AWS solution for large public datasets where the data owner does not want to bear egress costs. The dataset remains accessible; researchers simply pay for what they download rather than the institution absorbing all costs.

**B is wrong** because S3 Cross-Region Replication copies data to other Regions, incurring replication fees and storage costs in each destination Region. This multiplies storage costs (500 TB × N Regions) and adds CRR replication charges without eliminating data transfer fees — researchers still pay (or the institution pays) for egress from the replicated buckets.

**C is wrong** because S3 Glacier Deep Archive is designed for data accessed once or twice per year with retrieval times of 12–48 hours. Requiring researchers to submit restore requests before downloading adds significant friction and latency to an accessibility-focused public dataset. The institution would also incur restore request costs at scale.

**D is wrong** because S3 Transfer Acceleration actually costs more per GB than standard S3 data transfer — it uses CloudFront edge locations to improve upload/download speeds for distant users. It increases costs rather than reducing them. It does not shift costs to requesters.
