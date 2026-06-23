---
id: "perf-056"
domain: "performant"
service: "EC2"
difficulty: "hard"
type: "single"
options:
  A: "T2 CPU credits persist through stop/start cycles; unused credits roll over indefinitely"
  B: "T2 CPU credits are lost when the instance is stopped; the balance resets to zero on restart"
  C: "T2 CPU credits are lost only upon instance termination, not on stop/start"
  D: "T2 CPU credits accumulate indefinitely and are shared across all T2 instances in the account"
answer: ["B"]
tags: ["ec2", "t2", "burstable", "cpu-credits", "stop-start"]
---

A development team runs T2 instances that are stopped each night and restarted in the morning. The team notices that instances are throttled at CPU baseline performance every morning rather than having burst capacity available. What explains this behavior?

### Explanation

**B is correct.** The AWS EC2 FAQ states that CPU Credits "do NOT persist through stop/start cycle." When a T2 instance is stopped, all accumulated CPU credits are lost. Upon restart, the instance begins re-earning credits from zero at the baseline credit rate for its size. This explains why the development team sees throttled performance each morning — the instances restart with an empty credit balance and need time to accumulate credits before bursting is possible.

**A is wrong** because the FAQ is explicit that credits do not persist through stop/start cycles. Credits also do not roll over indefinitely; there is a maximum credit balance based on instance size.

**C is wrong** because credits are lost upon **stop**, not just upon termination. The FAQ specifically calls out the stop/start cycle as the event that resets the credit balance, making this a common exam trap.

**D is wrong** on both counts: credits do not accumulate indefinitely (there is a cap), and they are not shared across instances. CPU credits are tracked per individual instance, not pooled at the account level.
