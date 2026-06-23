---
id: "perf-039"
domain: "performant"
service: "S3"
difficulty: "easy"
type: "single"
options:
  A: "Enable S3 Transfer Acceleration and upload directly to the accelerated endpoint from the branch offices."
  B: "Set up an AWS Site-to-Site VPN from each branch office to the AWS VPC containing the S3 bucket."
  C: "Use AWS DataSync to schedule regular transfers from each branch office to S3."
  D: "Deploy an AWS Storage Gateway (File Gateway) in each branch office to buffer uploads before forwarding to S3."
answer: ["A"]
tags: ["s3", "transfer-acceleration", "upload-performance", "global"]
---

A media company has branch offices in Europe, Asia, and South America that must upload large video files (2-20 GB each) to a single Amazon S3 bucket located in us-east-1. Uploads over the public internet are slow and unreliable due to long geographic distances. Which solution MOST improves upload speed for global branch offices to the us-east-1 S3 bucket?

### Explanation

**A is correct.** S3 Transfer Acceleration uses Amazon CloudFront's globally distributed edge locations to accelerate uploads. Instead of routing over the public internet the entire distance, the client uploads to the nearest CloudFront edge PoP, and the data is then transferred over AWS's optimized, high-bandwidth backbone network to the S3 bucket. This can improve upload speeds by 50-500% for long-distance transfers, addressing the core problem of slow, unreliable public internet paths.

**B is wrong** because a Site-to-Site VPN routes traffic through an encrypted tunnel to the AWS VPC, not directly to S3. VPN throughput is limited by the on-premises internet connection and adds encryption/decryption overhead. More critically, it routes traffic over the same public internet paths — just encrypted — without the speed benefit of the AWS backbone. It also requires significant networking infrastructure per branch.

**C is wrong** because AWS DataSync is a scheduled data migration and synchronization service designed for moving large datasets efficiently, often for one-time or periodic migrations. While it does use the AWS network for transfers, it is not optimized for real-time large-file upload workflows from distributed branch offices. It also requires the DataSync agent to be installed at each branch.

**D is wrong** because Storage Gateway File Gateway provides an NFS/SMB interface for local applications and caches data locally before uploading asynchronously to S3. While it improves the local write experience, background uploads still traverse the public internet to S3 and experience the same geographic latency. Transfer Acceleration directly addresses the upload path bottleneck.
