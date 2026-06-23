---
id: "perf-026"
domain: "performant"
service: "Aurora"
difficulty: "medium"
type: "single"
options:
  A: "Enable Aurora Multi-Master to allow all instances to handle both reads and writes, distributing read traffic automatically."
  B: "Add Aurora read replicas and configure Aurora Auto Scaling to add or remove replicas based on average CPU utilization or replica lag."
  C: "Enable Aurora Serverless v2 for the read replicas so they scale compute independently of the writer instance."
  D: "Create a custom endpoint pointing to all read replica instances and manually scale replicas before anticipated traffic increases."
answer: ["B"]
tags: ["aurora", "read-replicas", "auto-scaling", "performance"]
---

A company runs an Aurora MySQL database that serves a reporting workload with highly variable read traffic throughout the day. During business hours, read queries spike dramatically and a fixed number of read replicas becomes insufficient, causing query queuing. At night, the read replicas sit idle, incurring unnecessary cost. Which Aurora feature BEST handles variable read traffic while minimizing cost?

### Explanation

**B is correct.** Aurora Auto Scaling for read replicas monitors CloudWatch metrics (typically `AuroraReplicaLag` or `CPUUtilization`) and automatically provisions or removes Aurora Replicas within a defined minimum and maximum count. This directly solves the variable traffic problem: replicas scale out during daytime spikes to reduce query queuing, and scale in at night to reduce cost. Combined with an Aurora reader endpoint that automatically distributes connections across available replicas, the solution is fully managed.

**A is wrong** because Aurora Multi-Master (for MySQL) allows multiple writer nodes, which is designed for write availability, not read scaling. In practice, Aurora Multi-Master has significant limitations and is rarely the right tool. More importantly, it does not automatically scale the number of instances based on read load.

**C is wrong** because Aurora Serverless v2 is a capacity option for the writer or reader instance itself — it scales the compute (ACUs) of a single instance up and down. It does not automatically add or remove instances. For distributing read traffic across multiple replicas, Auto Scaling of replicas is still required.

**D is wrong** because manually managing replica counts is the operational overhead the question asks to eliminate. Custom endpoints improve connection routing but do not add or remove replicas automatically. Pre-scaling before anticipated traffic adds cost and misses unexpected spikes.
