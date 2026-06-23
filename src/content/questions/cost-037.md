---
id: "cost-037"
domain: "cost-optimized"
service: "Direct Connect"
difficulty: "medium"
type: "single"
options:
  A: "Continue using S3 Transfer Acceleration to reduce transfer time; the acceleration fee is offset by faster transfers."
  B: "Switch all data transfers to use AWS Site-to-Site VPN, which has no data transfer charges."
  C: "Establish an AWS Direct Connect connection; data transferred out to on-premises over Direct Connect is charged at a lower per-GB rate than internet data transfer."
  D: "Use Amazon S3 Multipart Upload with aggressive parallelism to reduce the time data spends in transit."
answer: ["C"]
tags: ["direct-connect", "data-transfer", "cost-optimization", "egress", "hybrid"]
---

A media company transfers 500 TB of video content from Amazon S3 to its on-premises post-production facility every month. The company currently transfers data over the internet and pays standard AWS data transfer out pricing. The CFO wants to reduce the monthly data transfer costs significantly. Which approach delivers the largest cost reduction for this ongoing high-volume transfer workload?

### Explanation

**C is correct.** AWS Direct Connect provides a dedicated private network connection between on-premises and AWS. Data transfer out pricing over Direct Connect is significantly lower than internet data transfer pricing — typically around 50–70% less per GB depending on the port speed and location. At 500 TB/month, this price difference produces substantial monthly savings. Direct Connect also provides more consistent bandwidth than internet transfers, reducing transfer time. For high-volume, ongoing data transfer workloads, Direct Connect is the primary AWS cost optimisation mechanism.

**A is wrong** because S3 Transfer Acceleration uses CloudFront edge locations to speed up S3 uploads — not downloads from S3 to on-premises. Transfer Acceleration adds a per-GB surcharge on top of standard S3 pricing; it does not reduce egress costs. It is designed for latency optimisation, not cost reduction.

**B is wrong** because AWS Site-to-Site VPN does not have zero data transfer charges. Traffic routed through a VPN still incurs standard EC2/VGW data transfer out charges. VPN also uses the public internet, so it does not reduce the data transfer cost per GB the way Direct Connect does. Additionally, VPN bandwidth is limited compared to high-speed Direct Connect ports (up to 100 Gbps).

**D is wrong** because S3 Multipart Upload is an upload optimisation that improves the reliability and speed of large file uploads to S3. It has no effect on data transfer out costs because it applies to inbound (upload) operations, not to the download/egress path from S3 to on-premises. It also does not affect per-GB pricing.
