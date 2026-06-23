---
id: "perf-066"
domain: "performant"
service: "DynamoDB"
difficulty: "hard"
type: "single"
options:
  A: "Store the 600 KB document in the DynamoDB item using the Binary (B) data type"
  B: "Store the document in Amazon S3 and store the S3 object key as an attribute in the DynamoDB item"
  C: "Enable DynamoDB compression to allow items larger than the standard limit"
  D: "Split the document across multiple DynamoDB items and use a sort key to reconstruct the order"
answer: ["B"]
tags: ["dynamodb", "item-size-limit", "s3", "large-objects"]
---

A developer is building a document management system using Amazon DynamoDB. Each document includes metadata (author, tags, timestamps) plus the full document content. Some documents are 600 KB in size. The developer wants to store everything in DynamoDB for simplicity. What should the solutions architect recommend?

### Explanation

**B is correct.** Amazon DynamoDB has a hard maximum item size of 400 KB per item. A 600 KB document exceeds this limit and cannot be stored directly in DynamoDB under any configuration. The standard pattern for large objects is to store the binary content in Amazon S3 and store only the S3 object key (and any metadata) as attributes in the DynamoDB item. This keeps DynamoDB items small and leverages S3's virtually unlimited storage for large payloads.

**A is wrong** because the Binary (B) data type supports binary data but does not circumvent the 400 KB item size limit. The 400 KB limit applies to the total item size across all attributes, including Binary attributes. A 600 KB binary attribute would violate this limit regardless of data type.

**C is wrong** because DynamoDB does not offer a native compression feature that increases the 400 KB item limit. The 400 KB limit is a hard service limit. While applications can compress data before writing it, even compressed data must fit within 400 KB — and a 600 KB document compressed may or may not fit depending on content type.

**D is wrong** because splitting across items is technically possible but operationally fragile. It requires application-level reassembly logic, atomic update complexity across multiple items, and creates consistency challenges. The S3 reference pattern (B) is the AWS-recommended and industry-standard approach for large object storage alongside DynamoDB.
