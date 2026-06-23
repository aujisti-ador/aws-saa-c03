---
id: "cost-023"
domain: "cost-optimized"
service: "S3"
difficulty: "medium"
type: "single"
options:
  A: "Enable S3 Requester Pays on the bucket so that the requesting accounts pay for data transfer and request costs."
  B: "Move the dataset to S3 Glacier so storage costs are minimized for the provider."
  C: "Use S3 Select so customers retrieve only the columns they need, reducing transfer costs for the provider."
  D: "Enable S3 Transfer Acceleration so customers download data faster."
answer: ["A"]
tags: ["s3", "requester-pays", "data-transfer", "cost"]
---

A company hosts a large public dataset in S3 that is accessed by thousands of external customers who download data regularly. The company pays significant monthly data transfer costs and wants to shift those costs to the customers who consume the data. Which solution accomplishes this with the LEAST operational overhead?

### Explanation

**A is correct.** S3 Requester Pays buckets shift the cost of requests and data transfer out to the requester rather than the bucket owner. Customers must authenticate with AWS credentials to access the bucket, and their AWS accounts are billed for data transfer and request costs. This is a native S3 feature requiring minimal configuration and no changes to the dataset or application architecture.

**B is wrong** — Moving data to S3 Glacier reduces the provider's storage cost but does not shift data transfer costs to customers. Glacier also has retrieval delays and fees that would degrade the customer experience for frequent downloads.

**C is wrong** — S3 Select allows customers to retrieve a subset of object data using SQL expressions, reducing the amount of data transferred per query. This can reduce transfer costs but it does not shift those costs to the customer—the bucket owner still pays for outbound data. It also requires customers to use the S3 Select API rather than standard GET requests.

**D is wrong** — S3 Transfer Acceleration speeds up transfers using CloudFront edge locations but increases cost rather than reducing it. The bucket owner still pays for the data transfer, and Transfer Acceleration adds an additional per-GB charge.
