---
id: "perf-059"
domain: "performant"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "A T2 nano instance provides 2 vCPUs and a baseline of 5% CPU performance"
  B: "A T2 large instance provides 2 vCPUs and a baseline of 60% CPU performance"
  C: "T2 baseline performance for nano is 5% and for 2xlarge is 135%, with a CPU credit providing one full vCPU for one minute"
  D: "CPU credits are consumed at the same rate regardless of the T2 instance size"
answer: ["C"]
tags: ["ec2", "t2", "burstable", "cpu-credits", "baseline"]
---

A solutions architect is selecting a T2 instance size for a variable-load web application. The application needs guaranteed minimum CPU performance and the ability to burst. Which statement about T2 instance CPU credit behavior is accurate?

### Explanation

**C is correct.** The AWS EC2 FAQ specifies: "A CPU Credit provides the performance of a full CPU core for one minute." The baseline performance ranges from **5% (nano)** to **135% (2xlarge)**. Instances earn credits continuously at a rate tied to their instance size (larger instances earn credits faster). When the actual CPU usage exceeds the baseline, credits are consumed; when usage is below baseline, credits accumulate up to the maximum balance for that size.

**A is wrong** because while T2 nano has a 5% baseline (correct), the vCPU count for nano is **1 vCPU**, not 2. The FAQ maps nano/micro/small/medium to 1 vCPU and large to 2 vCPUs.

**B is wrong** because T2 large does provide 2 vCPUs (correct), but the baseline for T2 large is not 60%. The FAQ states the range is 5% (nano) to 135% (2xlarge); T2 large has a moderate baseline between those extremes.

**D is wrong** because CPU credits are consumed based on actual CPU usage relative to the instance's baseline. Larger instances have higher baselines and earn credits at a higher rate, so the credit dynamics differ significantly by instance size.
