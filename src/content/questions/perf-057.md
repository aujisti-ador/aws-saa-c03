---
id: "perf-057"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "arm64 AMIs can run on both Graviton2-based instances and x86 instances using binary translation"
  B: "Graviton2-based instances (M6g, C6g, R6g) require arm64 AMIs; x86 AMIs are incompatible and cannot be used"
  C: "x86 AMIs can run on Graviton2 instances after enabling the Graviton compatibility layer in the AWS console"
  D: "Graviton2 instances support both x86 and arm64 AMIs depending on the virtualization type selected"
answer: ["B"]
tags: ["ec2", "graviton", "arm64", "ami", "compatibility"]
---

A company wants to migrate its existing EC2 fleet running x86-based AMIs to AWS Graviton2 instances (M6g family) to reduce costs. A solutions architect is assessing compatibility requirements. Which statement accurately describes the AMI requirement?

### Explanation

**B is correct.** The AWS EC2 FAQ states that Graviton2-based instances "Require arm64 AMIs (x86 AMIs incompatible)." This means existing x86 AMIs cannot be used on M6g, C6g, or R6g instances. For compiled languages (C, C++, Go, Rust), applications must be recompiled for the arm64 architecture. The FAQ notes that interpreted languages such as Java, Python, and Node.js "run with minimal changes."

**A is wrong** because x86 AMIs are explicitly described as incompatible with Graviton2 instances. There is no binary translation layer provided by AWS for running x86 AMIs on Graviton processors.

**C is wrong** because there is no "Graviton compatibility layer" available in the AWS console. The incompatibility is at the hardware instruction set level — Graviton2 uses Arm architecture, which cannot natively execute x86 instructions without a software emulation layer, which AWS does not provide.

**D is wrong** because Graviton2 instances do not support x86 AMIs regardless of virtualization type. The choice of HVM or PV virtualization does not affect CPU architecture compatibility; arm64 AMIs are always required.
