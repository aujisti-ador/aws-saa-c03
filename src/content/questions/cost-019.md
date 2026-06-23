---
id: "cost-019"
domain: "cost-optimized"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Use Spot Instance interruption notices (2-minute warning) and configure the application to save a checkpoint before termination."
  B: "Use On-Demand Instances for the entire workload to avoid interruptions."
  C: "Use Reserved Instances and set the instance termination behavior to Stop instead of Terminate."
  D: "Use Spot Instances with a Spot Fleet and set the interruption behavior to Hibernate."
answer: ["D"]
tags: ["spot", "spot-fleet", "interruption", "hibernate", "ec2", "cost"]
---

A company runs a stateful data-processing application on EC2 Spot Instances. The application takes 30 minutes to initialize and build its in-memory state before it can process work. Spot interruptions cause the full 30-minute initialization to repeat, significantly affecting throughput. Which approach handles Spot interruptions MOST cost-effectively while minimizing restart overhead?

### Explanation

**D is correct.** Spot Instance hibernation saves the instance's RAM contents to the EBS root volume when the 2-minute interruption notice is received. When capacity becomes available again, the instance resumes from exactly the saved state, eliminating the 30-minute re-initialization. This combines the cost savings of Spot pricing with minimal productivity loss from interruptions. Spot Fleet manages relaunch automatically.

**A is wrong** — Using the 2-minute warning to save a checkpoint is useful, but checkpointing then reloading from disk still requires application-level restore logic and likely more than 2 minutes to rebuild full in-memory state. Hibernation is a more complete and simpler solution when the state is in RAM.

**B is wrong** — On-Demand Instances are significantly more expensive (up to 10x) than Spot. The cost penalty far outweighs the convenience of avoiding interruptions for a fault-tolerant workload.

**C is wrong** — Reserved Instances are a purchasing model, not an interruption-handling mechanism. Setting termination behavior to Stop does not apply to Spot Instances; Spot Instances are terminated or stopped by AWS based on capacity, not by instance settings.
