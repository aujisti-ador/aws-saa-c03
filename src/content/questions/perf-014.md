---
id: "perf-014"
domain: "performant"
service: "EBS"
difficulty: "medium"
type: "single"
options:
  A: "io2 Block Express — up to 256,000 IOPS."
  B: "gp3 — 3,000 baseline IOPS, up to 16,000."
  C: "st1 — throughput-optimized HDD."
  D: "gp2 — IOPS scales with volume size."
answer: ["A"]
tags: ["ebs", "io2", "iops", "database"]
---

A company's Oracle database on EC2 requires sustained 100,000 IOPS with sub-millisecond latency. Which EBS volume type meets this requirement?

### Explanation

**A is correct.** io2 Block Express volumes support up to 256,000 IOPS with sub-millisecond latency. They are purpose-built for I/O-intensive databases that need guaranteed sustained high IOPS. io2 Block Express also provides 99.999% durability (100x more than standard volumes).

**B is wrong** — gp3 maxes out at 16,000 IOPS, far below the 100,000 requirement.

**C is wrong** — st1 is an HDD volume optimized for throughput (MB/s), not IOPS. It's designed for sequential workloads like log processing, not random I/O databases.

**D is wrong** — gp2 maxes out at 16,000 IOPS (at 5,334 GB), still far below 100,000.
