---
title: "Exam Overview"
order: 0
---

## AWS Certified Solutions Architect – Associate (SAA-C03)

The SAA-C03 is one of the most popular AWS certifications. It validates your ability to design well-architected solutions using AWS services.

### Exam Format

| Detail | Value |
|---|---|
| **Duration** | 130 minutes |
| **Questions** | 65 scored + 15 unscored (you won't know which) |
| **Format** | Multiple choice (1 correct) and multiple response (2+ correct) |
| **Passing score** | 720 / 1000 (~72%) |
| **Cost** | $150 USD |
| **Validity** | 3 years |
| **Delivery** | Pearson VUE test center or online proctored |

### Exam Domains & Weightings

| Domain | Weight | Focus Areas |
|---|---|---|
| **1. Design Secure Architectures** | 30% | IAM, VPC, KMS, encryption, Organizations, compliance |
| **2. Design Resilient Architectures** | 26% | Multi-AZ, Auto Scaling, backups, DR strategies, decoupling |
| **3. Design High-Performing Architectures** | 24% | Compute selection, storage optimization, caching, CDN |
| **4. Design Cost-Optimized Architectures** | 20% | Right-sizing, purchasing options, storage tiering, data transfer |

### Tips for Exam Day

1. **Read the full question** — SAA questions are scenario-heavy. The last sentence often contains the key constraint ("MOST cost-effective", "LEAST operational overhead").
2. **Eliminate wrong answers first** — often 2 answers are clearly wrong, then compare the remaining 2.
3. **Watch for trap words** — "MOST secure", "LEAST latency", "MINIMUM cost". These change which option is correct.
4. **AWS services > custom solutions** — AWS almost always prefers managed services over self-managed.
5. **Time management** — 130 minutes for 65 questions ≈ 2 minutes per question. Flag and move on if stuck.
6. **Multi-AZ ≠ reads** — RDS Multi-AZ standby does NOT serve read traffic. This trap appears in many questions.
7. **Know your caching** — CloudFront, ElastiCache, DAX, API Gateway caching — know when to use each.
8. **SQS is the default decoupling answer** — when they say "decouple", "buffer", or "smooth traffic spikes", think SQS first.
