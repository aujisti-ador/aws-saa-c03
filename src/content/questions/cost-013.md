---
id: "cost-013"
domain: "cost-optimized"
service: "EC2"
difficulty: "easy"
type: "single"
options:
  A: "Use Spot Instances for the worker nodes and On-Demand for the master node."
  B: "Use Reserved Instances for all nodes."
  C: "Use all On-Demand Instances."
  D: "Use all Spot Instances including the master node."
answer: ["A"]
tags: ["ec2", "spot", "emr", "batch", "cost"]
---

A company runs nightly batch processing on an EMR cluster. The master node must remain stable, but worker nodes can be interrupted and replaced. Which combination MINIMIZES cost?

### Explanation

**A is correct.** The master node must be stable (it coordinates the cluster), so On-Demand is appropriate. Worker nodes are fault-tolerant — if a Spot Instance is interrupted, EMR can replace it with another Spot or On-Demand instance. Spot instances save up to 90% on the compute-heavy worker fleet.

**B is wrong** — Reserved Instances for nightly batch processing waste money during the ~18 hours/day when the cluster isn't running.

**C is wrong** — all On-Demand is the most expensive option and doesn't leverage the fault-tolerant nature of worker nodes.

**D is wrong** — using Spot for the master node risks losing the cluster coordinator, which would restart the entire job.
