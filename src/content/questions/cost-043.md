---
id: "cost-043"
domain: "cost-optimized"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "EC2 billing switches from per-second to per-hour when instances run longer than 1 hour"
  B: "EC2 usage is billed either by the hour or by the second depending on instance type; the vCPU limit does not affect monthly billing"
  C: "EC2 billing is always per-second with a 1-minute minimum, and vCPU limits directly cap the monthly bill"
  D: "EC2 billing is per-hour only; partial hours are rounded up to the nearest full hour"
answer: ["B"]
tags: ["ec2", "billing", "per-second", "per-hour", "vcpu-limits", "cost"]
---

A finance team is analyzing EC2 costs for short-lived batch jobs that run for 3-4 minutes each. They also want to understand whether the regional vCPU limit affects their monthly billing maximum. Which statement correctly describes EC2 billing granularity and the relationship between vCPU limits and billing?

### Explanation

**B is correct.** The AWS EC2 FAQ states: "EC2 usage is still calculated either by the hour or the second" and that vCPU-based limits "do NOT apply to monthly billing." Most Linux-based EC2 instances are billed per second with a 1-minute minimum, which benefits short-running batch jobs (a 3-minute job costs 3 minutes, not a full hour). The vCPU limit controls how many vCPUs can run simultaneously (not cumulative monthly usage), so it does not cap or affect the total monthly bill.

**A is wrong** because EC2 billing does not switch granularity based on runtime. The billing model (per-hour or per-second) is determined by instance type and OS, not by how long the instance runs. Linux instances are billed per second throughout their entire runtime.

**C is wrong** because while per-second billing with a 1-minute minimum is accurate for Linux instances, the statement that vCPU limits "directly cap the monthly bill" is incorrect. vCPU limits control concurrent capacity (how many can run at once), not cumulative monthly usage. Customers can run many instances sequentially within the same month, far exceeding what the vCPU limit would suggest as a monthly maximum.

**D is wrong** because per-hour billing rounded up to the nearest hour applies to Windows instances (and some older Linux pricing models), not to all EC2 instances. Most Linux instance types switched to per-second billing (with a 1-minute minimum) in October 2017, significantly reducing costs for short-running workloads like the 3-4 minute batch jobs in this scenario.
