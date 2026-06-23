---
title: "Auto Scaling Cheatsheet"
domain: "resilient"
order: 13
summary: "Scaling policies, Launch Templates, warm pools, lifecycle hooks — Auto Scaling quick reference."
---

## Key Numbers & Limits

| Resource | Limit |
|---|---|
| Max instances per Auto Scaling Group | 2,500 |
| Default cooldown period | 300 seconds |
| Min cooldown period | 0 seconds |
| Lifecycle hook default timeout | 3,600 seconds (1 hour) |
| Lifecycle hook max timeout | 7,200 seconds (2 hours) |
| Scheduled actions per ASG | 125 |
| Launch configurations per account | 200 |
| Launch templates per account | 5,000 |
| Launch template versions per template | 10,000 |
| Warm pool max instances | Up to ASG max capacity |
| Step scaling — steps per policy | No hard limit |
| Target tracking — target utilization range | 1.0 – 100.0 |
| Predictive scaling — forecast horizon | Up to 48 hours |
| ASG per region | 500 |

---

## Scaling Policy Comparison

| Policy Type | Trigger | Cooldown | Behavior | Best For |
|---|---|---|---|---|
| Target Tracking | Metric drifts from target value | Managed automatically | Scales in/out to maintain target (e.g., CPU = 50%) | CPU, ALB request count per target, custom metrics |
| Step Scaling | CloudWatch alarm; scale by configurable steps based on breach magnitude | Configurable (no mandatory wait) | Larger breach = larger scale-out step | Proportional response; no cooldown between steps |
| Simple Scaling | CloudWatch alarm; single fixed scaling action | Full cooldown required before next action | Fixed add/remove regardless of metric magnitude | Legacy; prefer step or target tracking |
| Scheduled Scaling | Time-based (cron expression or one-time) | N/A | Predictable, calendar-driven capacity changes | Known traffic patterns (business hours, batch windows) |
| Predictive Scaling | ML forecast based on historical load patterns | N/A (proactive) | Pre-scales before expected load increase | Cyclical patterns (daily/weekly); combine with reactive policies |

**Target Tracking** is simplest to configure — just set the metric and target value, AWS handles the rest.
**Step Scaling** is more responsive than Simple Scaling — does not wait for cooldown between scale-out steps.

---

## Launch Template vs Launch Configuration

| Feature | Launch Template | Launch Configuration |
|---|---|---|
| Versioning | Yes — multiple versions; specify `$Default` or `$Latest` | No — immutable; create new to change |
| Multiple instance types | Yes — mixed instances policy | No — single instance type |
| Spot + On-Demand mixing | Yes | No |
| T2/T3 unlimited | Yes | No |
| EBS throughput | Yes (gp3 IOPS/throughput) | Limited |
| Network interfaces | Multiple ENIs | Limited |
| Placement groups | Yes | Yes |
| AWS recommendation | Preferred (new features only added here) | Legacy (do not use for new ASGs) |

**Launch Configurations are deprecated.** AWS no longer adds new features to them. Migrate to Launch Templates.

---

## Termination Policy (Scale-In)

Default termination order (evaluated in sequence):

1. Select AZ with most instances (balance AZs).
2. Within that AZ, find instances using the **oldest launch configuration or template**.
3. Among those, terminate the instance **closest to the next billing hour**.
4. If still tied, terminate at random.

**Custom termination policies:** `OldestInstance`, `NewestInstance`, `OldestLaunchConfiguration`, `OldestLaunchTemplate`, `ClosestToNextInstanceHour`, `AllocationStrategy`, `Default`.

**Instance scale-in protection:** Protect specific instances from scale-in termination (e.g., instances running long-running jobs).

---

## Lifecycle Hooks

Lifecycle hooks pause instance launch or termination to allow custom actions:

| Hook Type | When Triggered | Actions You Can Take |
|---|---|---|
| Launch hook | After instance starts, BEFORE it's InService | Install software, configure, run health checks, warm up |
| Terminate hook | BEFORE instance is terminated | Drain connections, export logs, deregister from external registries |

**Hook actions:**
- `CONTINUE` — proceed with launch/termination.
- `ABANDON` — abort (on launch: terminate instance; on terminate: cancel termination attempt).

**Notification targets:** SNS, SQS, EventBridge (previously CloudWatch Events).
**Default timeout:** 3,600 seconds (1 hour). Extend with `RecordLifecycleActionHeartbeat`.
**heartbeat:** Must call heartbeat before timeout or instance proceeds based on `DefaultResult` setting.

---

## Warm Pool

A warm pool keeps pre-initialized instances ready to launch quickly:

| Feature | Detail |
|---|---|
| Purpose | Reduce launch latency by pre-initializing instances |
| Instance states in pool | Stopped (default, no compute charge), Running, Hibernated |
| Pool size | Min size + warm pool size = total managed |
| Lifecycle | Instances go through launch lifecycle hook before entering warm pool |
| Scale-out behavior | Pull from warm pool first, then launch new if pool empty |
| Use case | Applications with long bootstrap time (AMI install, software config) |

**Stopped state** in warm pool: no EC2 compute charge, but EBS storage is charged.
**Hibernated state:** Saves RAM to EBS, faster resume than stopped.

---

## Health Check Types

| Health Check | What It Checks | Mark as Unhealthy If |
|---|---|---|
| EC2 (default) | EC2 instance status checks (System + Instance) | Status check fails |
| ELB | Load balancer health check response | Target fails ELB health check |
| Custom | External call to `SetInstanceHealth` API | You explicitly mark it unhealthy |

**ELB health checks must be explicitly enabled** on the ASG — not on by default even if instances are in an ELB target group.
**EC2 health check:** Does not know if your application is running — only that the EC2 instance is reachable.
**Best practice:** Enable ELB health checks for ASGs behind a load balancer to replace app-failed instances.

---

## Mixed Instances Policy

Configure multiple instance types and purchase options in a single ASG:

| Setting | Detail |
|---|---|
| Base On-Demand capacity | Fixed number of On-Demand instances always maintained |
| On-Demand percentage above base | What percentage of scale-out capacity uses On-Demand |
| Instance type overrides | List of instance types (ASG picks based on availability and price) |
| Spot allocation strategy | `capacity-optimized` (recommended), `lowest-price`, `price-capacity-optimized` |
| Weight | Assign different weights per instance type (e.g., 4xlarge = weight 4) |

**`capacity-optimized` strategy** reduces Spot interruptions by choosing from the deepest Spot capacity pools.
**Spot Fleet vs Mixed Instances Policy:** Mixed Instances Policy is the modern approach integrated with ASG.

---

## Common Patterns

**Blue/Green with ASG:** Create new ASG (green) with new launch template. Shift traffic via Route 53 weighted routing or ALB weighted target groups. Terminate old ASG (blue) after validation.

**Canary deployment:** Use weighted target groups in ALB — route 10% to new ASG, 90% to old ASG. Gradually increase.

**Scale to zero for cost savings:** Set ASG min=0. Schedule scale-out to min=1 before business hours start.

**Instance refresh:** Rolling update of launch template changes across ASG. Replaces instances in batches based on `MinHealthyPercentage`.

---

## Exam Traps

- **Cooldown does NOT apply to Target Tracking or scheduled scaling** — only to Simple and Step scaling.
- **Simple Scaling waits for the full cooldown period** before evaluating again — this can cause under-scaling during rapid traffic spikes.
- **ELB health checks are NOT automatically enabled** when you attach an ASG to an ELB — must explicitly set `HealthCheckType: ELB`.
- **Default termination policy uses the oldest launch configuration/template**, not the oldest instance.
- **Launch Configurations cannot be modified** — must create a new one. Launch Templates support versioning.
- **Lifecycle hooks block instance launch/termination** — the instance is in a wait state. If the hook times out without `CONTINUE`, it uses `DefaultResult` (CONTINUE or ABANDON).
- **Warm pool instances in Stopped state still incur EBS charges** — no EC2 compute charge.
- **Predictive scaling only forecasts** — it pre-scales capacity based on ML model. Combine with reactive policies for unexpected spikes.
- **Instance refresh respects `MinHealthyPercentage`** — set appropriately to avoid downtime during rolling updates.
- **Scale-in protection is per-instance** — useful for stateful instances processing long jobs. Not a substitute for draining connections.
- **ASG does not automatically rebalance Spot and On-Demand** mix unless Mixed Instances Policy is configured.
- **Max instances per ASG is 2,500** — not 100 or 1,000. Important for large-scale auto scaling.
