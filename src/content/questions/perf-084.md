---
id: "perf-084"
domain: "performant"
service: "Lambda"
difficulty: "easy"
type: "single"
options:
  A: "Package the shared libraries inside each function's deployment ZIP to ensure version consistency"
  B: "Store shared libraries in an S3 bucket and download them at function startup"
  C: "Use Lambda Provisioned Concurrency to pre-load shared libraries into memory"
  D: "Use Lambda Layers to share common libraries, dependencies, and configuration across multiple functions"
answer: ["D"]
tags: ["lambda", "layers", "shared-libraries", "code-reuse"]
---

A team has twenty Lambda functions that all use the same internal utility library (500 MB total with dependencies). Each function currently packages the library in its own deployment ZIP, causing slow deployments and inconsistent library versions across functions. What is the AWS-recommended approach for sharing this library across all Lambda functions?

### Explanation

**D is correct.** Lambda Layers allow packaging shared code, libraries, and dependencies into a layer that can be attached to multiple Lambda functions. Each function can reference up to 5 layers, and layers are extracted to the /opt directory at runtime. This eliminates redundant packaging, reduces deployment package sizes, and ensures all functions use a consistent library version. Layers also have their own versioning, allowing controlled updates to the shared library.

**A is wrong.** Packaging shared libraries in every function's deployment ZIP is the current problem — it leads to deployment bloat (each ZIP carries the full 500 MB), slow deployments, and version drift when different functions update at different times. This approach has no coordination mechanism.

**B is wrong.** Downloading libraries from S3 at function startup introduces cold start latency (downloading 500 MB on every cold start would be extremely slow) and adds complexity. It is also less reliable than layers, which are cached on the execution environment. This approach is an anti-pattern for Lambda dependency management.

**C is wrong.** Lambda Provisioned Concurrency pre-initializes execution environments to eliminate cold starts — it has nothing to do with sharing code between functions. It does not provide a mechanism for one function to use another function's library code.
