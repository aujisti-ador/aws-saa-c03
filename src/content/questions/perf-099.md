---
id: "perf-099"
domain: "performant"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "Hibernation can be enabled on any EC2 instance type, including instances with more than 150 GB of RAM"
  B: "Hibernation saves the in-memory (RAM) state to the root EBS volume, which must be encrypted; maximum supported RAM is 150 GB"
  C: "Hibernation is supported with instance store root volumes and does not require EBS encryption"
  D: "An EC2 instance can remain in a hibernated state indefinitely with no time limit"
answer: ["B"]
tags: ["ec2", "hibernation", "ebs", "encryption", "ram"]
---

A development team runs large data processing EC2 instances that take 20 minutes to warm up their in-memory caches. They want to pause the instances overnight and resume them in the morning with all cached data intact, avoiding the 20-minute re-initialization. An architect suggests EC2 Hibernation. Which statement about EC2 Hibernation is ACCURATE?

### Explanation

**B is correct.** EC2 Hibernation saves the contents of the instance's RAM to the root EBS volume (as a file on the root partition). When the instance resumes, the RAM contents are restored from EBS, allowing the instance to continue exactly where it left off — including all in-memory caches. Two critical prerequisites: (1) the root EBS volume must be encrypted (to protect the potentially sensitive RAM contents written to disk), and (2) the instance RAM must be less than 150 GB. Hibernation supports a maximum hibernation duration of 60 days.

**A is wrong.** Hibernation is not supported for instances with more than 150 GB of RAM. Large memory instances (e.g., u-series or x-series with terabytes of RAM) cannot use hibernation. The 150 GB RAM limit is a hard constraint, not a soft recommendation.

**C is wrong.** Hibernation requires an EBS-backed root volume — it does not work with instance store root volumes. Instance store is ephemeral and cannot persist data between stops/starts, so there is no mechanism to save RAM contents to instance store for later restoration. EBS encryption is also mandatory, not optional.

**D is wrong.** EC2 instances can be hibernated for a maximum of 60 days. After 60 days, AWS automatically terminates a hibernated instance (with data preserved on the EBS root volume). This limit prevents hibernated instances from consuming account resources indefinitely without active use.
