---
id: "perf-060"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "EC2 instances are guaranteed to launch within 30 seconds of the RunInstances API call"
  B: "EC2 instances are expected to launch in less than 10 minutes from the RunInstances API call"
  C: "EC2 instance launch time is unpredictable and no SLA exists for launch duration"
  D: "EC2 instances launch immediately (under 1 minute) only for On-Demand; Spot instances may take up to 1 hour"
answer: ["B"]
tags: ["ec2", "launch-time", "sla", "runinstances"]
---

A company is designing an auto-scaling system and needs to understand EC2 instance launch latency to properly configure scale-out lead time. A solutions architect consults the EC2 FAQ for the documented instance launch time expectation. What does AWS specify?

### Explanation

**B is correct.** The AWS EC2 FAQ states: "Less than 10 minutes from the issue of the RunInstances call." This is the AWS-documented expectation for how quickly EC2 instances become available. Solutions architects designing auto-scaling should account for this launch time when configuring CloudWatch alarm thresholds and scaling cooldown periods — scaling actions should be triggered before traffic peaks, not after.

**A is wrong** because AWS does not guarantee 30-second instance launches. While instances often launch faster than 10 minutes in practice, the documented expectation from the FAQ is "less than 10 minutes," not 30 seconds.

**C is wrong** because the EC2 FAQ does provide an expected launch time of less than 10 minutes. Stating that no expectation exists is incorrect and would mislead architects designing time-sensitive scaling systems.

**D is wrong** because the FAQ does not differentiate launch time expectations between On-Demand and Spot instances based on purchasing model. The "less than 10 minutes" expectation applies generally. Spot instance availability depends on capacity, not launch duration once capacity is allocated.
