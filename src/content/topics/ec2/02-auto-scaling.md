---
title: "Auto Scaling"
order: 1
---

## Launch Templates vs Launch Configurations

Before creating an ASG, you define the instance configuration with either a Launch Template (LT) or Launch Configuration (LC).

| Feature | Launch Template | Launch Configuration |
|---|---|---|
| Status | **Current — use this** | Legacy — deprecated path |
| Versioning | Yes — multiple versions, default version | No — immutable, must create new |
| Multiple instance types | Yes — mixed instances policy | No — single type only |
| Spot + On-Demand mix | Yes | No |
| T2/T3 Unlimited mode | Configurable | Configurable |
| Advanced networking (EFA) | Yes | Limited |
| Placement groups | Yes | Yes |
| Dedicated hosts | Yes | No |
| Resource tagging at creation | Yes | No |
| Required for Spot Fleet | Yes | No |
| AWS recommendation | Preferred | Avoid for new workloads |

**Exam tip:** Launch Templates are required when using **mixed instances policy** (On-Demand + Spot mix) and **Spot Fleet**. If a question asks which to use for modern ASG features, always answer Launch Template.

---

## Auto Scaling Group (ASG) Core Settings

| Setting | Description | Notes |
|---|---|---|
| **Minimum capacity** | Fewest instances ASG will maintain | Can be 0 |
| **Maximum capacity** | Most instances ASG will launch | Hard ceiling |
| **Desired capacity** | Target number of instances right now | ASG scales toward this; adjust manually or via policy |
| **Health check grace period** | Seconds after launch before health checks begin | Default: **300s**; must be > instance startup time |
| **Default cooldown** | Pause between Simple Scaling actions | Default: **300s**; does NOT apply to Target Tracking or Step Scaling |
| **Termination policy** | Which instance to remove on scale-in | Default: balance AZs, then oldest LC/LT, then closest to billing hour |
| **Capacity rebalancing** | Proactively replaces Spot instances at high interruption risk | Only for Spot instances in ASG |

### Hard Limits (defaults, can be raised)

| Resource | Default Limit |
|---|---|
| Instances per ASG | **2,500** |
| ASGs per region | **200** |
| Launch Templates per region | 200 |

---

## Scaling Policies

### Target Tracking Scaling

- **Simplest and most common** — define a target metric value; ASG adjusts to maintain it.
- AWS creates CloudWatch alarms automatically; you do not define them manually.
- Scale-out faster than scale-in (asymmetric behavior to avoid flapping).
- **Cooldown does NOT apply** — target tracking has its own built-in stabilization.

**Predefined metrics:**
- `ASGAverageCPUUtilization` — target a CPU% (e.g., 50%)
- `ALBRequestCountPerTarget` — target requests per instance (e.g., 1000)
- `ASGAverageNetworkIn` / `ASGAverageNetworkOut` — network throughput targets

**Custom metrics:** Any CloudWatch metric (e.g., SQS queue depth per instance for worker scaling).

### Step Scaling

- Triggered by a **CloudWatch alarm** you define.
- Defines **step adjustments**: add/remove different amounts based on how far the metric is from the threshold.
- Does NOT wait for the cooldown before evaluating additional scale events.
- More fine-grained than simple scaling.

```
Alarm: CPU > 70% for 2 minutes → Add 2 instances
Alarm: CPU > 85% for 2 minutes → Add 4 instances
Alarm: CPU < 30% for 5 minutes → Remove 1 instance
```

### Simple Scaling

- Legacy policy — triggered by a CloudWatch alarm.
- Makes **one adjustment**, then **waits for cooldown** (300s default) before evaluating again.
- Least responsive of all policies — avoid for new workloads.
- Still tested on the exam as the policy where cooldown DOES apply.

### Scheduled Scaling

- Scale based on **time and date** — predictable load patterns.
- Define recurring schedules (cron expressions) or one-time actions.
- Sets desired/min/max capacity at a specific time.

**Use case:** Pre-scale before known peak periods (e.g., set desired=20 at 8am weekdays, set desired=5 at 8pm).

### Predictive Scaling

- Uses **ML to analyze historical patterns** and forecast future load.
- Pre-provisions capacity **before** demand arrives (proactive vs reactive).
- Requires at least **24 hours** of historical CloudWatch data.
- Can combine with Target Tracking: predictive handles baseline, target tracking handles spikes.

**Use case:** Workloads with cyclical patterns (daily traffic cycles, weekly seasonality).

---

## Warm Pools

A warm pool is a group of **pre-initialized, ready-to-use** instances waiting to be promoted to the ASG when scaling out. Eliminates the time to bootstrap a cold instance.

| Warm Pool State | Instance Status | Cost |
|---|---|---|
| **Running** | Fully initialized and running | Full instance cost |
| **Stopped** | Initialized, then stopped (EBS state preserved) | EBS storage only (much cheaper) |
| **Hibernated** | RAM saved to EBS | EBS storage only |

**Best practice:** Use "Stopped" state for warm pool to minimize cost while keeping fast scale-out.

**How it works:**
1. New instance launches into warm pool.
2. Lifecycle hook can run initialization scripts.
3. When ASG needs to scale out, it promotes a warm pool instance to the active fleet — near-instant.

---

## Lifecycle Hooks

Lifecycle hooks let you pause instance launch or termination to run custom actions (e.g., install software, drain connections, push logs).

| Hook | Triggered When | Default Action |
|---|---|---|
| `autoscaling:EC2_INSTANCE_LAUNCHING` | Instance about to enter `InService` state | CONTINUE (move to InService) |
| `autoscaling:EC2_INSTANCE_TERMINATING` | Instance about to be terminated | CONTINUE (proceed with termination) |

### Key Facts

| Attribute | Value |
|---|---|
| Default heartbeat timeout | **3600 seconds (1 hour)** |
| Max heartbeat timeout | 7200 seconds (2 hours) |
| Complete action | `CONTINUE` (proceed) or `ABANDON` (cancel — instance terminates if launching) |
| Notification targets | EventBridge, SNS, SQS |
| Extend timeout | Call `RecordLifecycleActionHeartbeat` API |

**Common use case — draining connections on termination:**
1. Scale-in event triggers termination lifecycle hook.
2. ASG sends notification to SQS/SNS/EventBridge.
3. Lambda function deregisters instance from load balancer, waits for in-flight requests.
4. Lambda calls `CompleteLifecycleAction(CONTINUE)`.
5. Instance terminates cleanly.

---

## Mixed Instances Policy

Combine On-Demand and Spot instances in one ASG for cost optimization without sacrificing availability.

```
Base On-Demand capacity:  2 instances (always On-Demand)
Remaining capacity:       filled with Spot (or On-Demand if Spot unavailable)
Spot allocation strategies:
  - capacity-optimized        → lowest interruption risk
  - price-capacity-optimized  → best balance of price and capacity (recommended)
  - lowest-price              → cheapest, higher interruption risk
  - diversified               → spread across pools
```

**Spot + On-Demand recommendation:** Use `price-capacity-optimized` strategy with multiple instance types across AZs to maximize Spot availability and minimize interruptions.

---

## Health Checks

| Type | What It Checks | When to Use |
|---|---|---|
| **EC2 (default)** | Instance state (running/stopped/terminated) + system status checks | Basic health; does not check application |
| **ELB** | Whether ELB health check passes (app layer) | **Recommended for web apps behind ALB/NLB** |
| **Custom** | Your own health check sent via API | Complex apps with custom logic |

**ELB health checks must be explicitly enabled on the ASG** — adding an ASG to an ELB does not automatically enable ELB health checks on the ASG.

**Grace period:** ASG will not act on health check failures during the grace period after launch. If grace period is shorter than the app startup time, the ASG will terminate healthy-but-still-starting instances.

---

## Instance Refresh

Rolling replacement of all instances in an ASG to apply a new Launch Template version (e.g., new AMI, new instance type).

| Setting | Description |
|---|---|
| **Min healthy percentage** | Minimum % of ASG capacity that must remain in service during refresh |
| **Warm-up time** | Seconds after new instance launches before it counts toward healthy % |
| **Checkpoint** | Pause refresh at specified percentages to validate before continuing |
| **Skip matching** | Skip instances already matching the desired configuration |

**Example:** Min healthy 80%, ASG of 10 instances → never replace more than 2 at once. Instance Refresh is the preferred way to roll out AMI updates without downtime.

---

## Termination Policies

Controls which instances are terminated during a scale-in event.

### Default Termination Policy (order of precedence)

1. Select the AZ with the **most instances** (or AZ imbalance).
2. Within that AZ, find instance using the **oldest Launch Configuration or Launch Template**.
3. If tie: pick instance **closest to the next billing hour**.
4. If still tied: random selection.

### Named Termination Policies

| Policy | Behavior |
|---|---|
| `Default` | As described above |
| `OldestInstance` | Terminate oldest running instance first |
| `NewestInstance` | Terminate newest instance first (useful for rollback validation) |
| `OldestLaunchConfiguration` | Terminate instances using oldest LC first |
| `OldestLaunchTemplate` | Terminate instances using oldest LT version first |
| `ClosestToNextInstanceHour` | Minimize cost by terminating those closest to billing hour |
| `AllocationStrategy` | Optimize Spot/On-Demand balance per configured strategy |

You can specify **multiple policies** — they are applied in order until a single instance is selected.

---

## Scale-In Protection

Marks specific instances as protected from termination during scale-in. Useful for:
- Instances processing long-running jobs.
- Leader/master nodes in a cluster.
- Instances that need graceful shutdown procedures.

Enable via console, CLI (`set-instance-protection`), or programmatically. Does NOT protect against instance failures or manual termination.

---

## Cooldown Period

- **Applies only to Simple Scaling** — after a simple scaling action, the ASG waits the cooldown duration before evaluating another scaling action.
- **Does NOT apply to Target Tracking or Step Scaling** — these have their own built-in stabilization mechanisms.
- Default: **300 seconds**.
- If your app takes 2 minutes to serve traffic after launch, set cooldown > 120s to prevent premature additional scaling.

---

## ELB Integration

| ALB / NLB Setting | Purpose |
|---|---|
| **Target group** | Register ASG instances — use ASG target group attachment, not static registration |
| **Connection draining** | Wait for in-flight requests before deregistering an instance (300s default) |
| **ELB health checks on ASG** | Must be **explicitly enabled** — does not happen automatically |
| **Sticky sessions** | Can cause uneven load if not aware; disable for stateless apps |

**Connection draining (Deregistration Delay):** When an instance is removed from a target group (scale-in or refresh), the ELB stops sending new requests but waits for existing connections to complete, up to the configured timeout (default 300s). This is separate from the ASG lifecycle hook.

---

## Exam Traps Summary

- **Cooldown only applies to Simple Scaling** — Target Tracking and Step Scaling have their own stabilization; cooldown does not block them.
- **ELB health checks must be explicitly enabled** on the ASG — even if instances are in an ELB target group, the ASG uses EC2 health checks by default.
- **Launch Templates are required** for mixed instances policy and Spot Fleet — Launch Configurations cannot do this.
- **Health check grace period must be >= instance startup time** — if too short, ASG will terminate healthy instances that haven't finished booting yet.
- **Warm pools reduce scale-out latency** — instances are pre-initialized; promote from pool instead of cold-launching.
- **Lifecycle hooks default timeout is 1 hour (3600s)** — if your hook takes longer, extend with heartbeat API calls or increase the timeout.
- **Max 2,500 instances per ASG** — this is a quota that can be raised, but know the default.
- **Predictive Scaling needs 24h of data** — it cannot be used on brand-new workloads with no history.
- **Scale-in protection does not protect against instance failure** — only against ASG-driven termination.
- **Instance Refresh requires min healthy %** — setting it too low risks a partial outage during the refresh.
- **`NewestInstance` termination policy** is used in canary-style rollbacks to remove the newest instance first if something goes wrong.
- **Desired capacity can be 0** — valid for scheduled workloads that only need to run during specific hours (set to 0 outside working hours).
