---
id: "perf-105"
domain: "performant"
service: "ECR"
difficulty: "easy"
type: "single"
options:
  A: "Configure an S3 lifecycle policy on the underlying ECR bucket to delete images older than 90 days"
  B: "Enable ECR image scanning on push to automatically delete vulnerable images"
  C: "Manually review and delete old images monthly using the AWS Console or CLI"
  D: "Create an ECR lifecycle policy that automatically expires untagged images and old image versions based on age or count rules"
answer: ["D"]
tags: ["ecr", "lifecycle-policy", "cost", "storage", "image-management"]
---

A DevOps team builds and pushes Docker images to Amazon ECR multiple times per day. After six months, the ECR repository contains thousands of untagged intermediate build images consuming hundreds of GB of storage and incurring significant monthly costs. The team wants to automatically clean up old images. What is the MOST efficient solution?

### Explanation

**D is correct.** Amazon ECR lifecycle policies allow defining rules that automatically expire and delete images based on age (e.g., images older than 30 days) or count (e.g., keep only the 10 most recent tagged images). Rules can target untagged images specifically (e.g., "expire all untagged images after 1 day") or tagged images matching a prefix pattern. Once configured, ECR evaluates and applies lifecycle rules automatically — no manual intervention is required. This is the AWS-native, zero-maintenance solution for ECR storage cost optimization.

**A is wrong.** ECR does not use S3 in a way that is accessible to customers — the underlying storage is managed by AWS and is not a standard S3 bucket in the customer's account. Customers cannot create or modify S3 lifecycle policies on ECR's backend storage. ECR lifecycle policies are the correct abstraction layer for managing image retention.

**B is wrong.** ECR image scanning (basic and Amazon Inspector-based enhanced scanning) inspects images for software vulnerabilities and CVEs. It does not automatically delete images — that is the role of lifecycle policies. Scanning and lifecycle management are separate, independent ECR features with different purposes.

**C is wrong.** Manual monthly review is operationally expensive, error-prone (a team member might delete an image still in use), and does not scale. With multiple pushes per day, manual cleanup cannot keep pace with image accumulation. Automated lifecycle policies are vastly superior for ongoing repository hygiene.
