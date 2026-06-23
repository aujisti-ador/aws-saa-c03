---
id: "perf-049"
domain: "performant"
service: "Step Functions"
difficulty: "hard"
type: "single"
options:
  A: "AWS Step Functions Standard Workflows — durably log every state transition, support exactly-once execution semantics, allow executions up to 1 year, and are billed per state transition."
  B: "AWS Step Functions Express Workflows (Synchronous) — run for up to 5 minutes, support at-least-once execution semantics, log to CloudWatch, and are billed per execution duration, suitable for high-throughput short-duration workflows."
  C: "AWS Step Functions Express Workflows (Asynchronous) — fire and forget, at-least-once semantics, run for up to 5 minutes, not suitable when the caller needs a synchronous response."
  D: "AWS Lambda with recursive calls — each Lambda invocation calls itself until the workflow completes, using DynamoDB to track state between invocations."
answer: ["B"]
tags: ["step-functions", "express-workflows", "standard-workflows", "synchronous", "orchestration"]
---

An e-commerce platform processes payment authorization requests that must complete within 30 seconds and return a synchronous success/failure response to the API caller. The workflow orchestrates five Lambda functions (fraud check, balance verification, charge, receipt generation, loyalty points). The system processes 50,000 orders per day with peak bursts of 500 concurrent requests. The team needs cost-effective orchestration where the API caller waits for the result. Which Step Functions workflow type BEST fits this use case?

### Explanation

**B is correct.** Step Functions Express Workflows (Synchronous) are designed for exactly this pattern: a caller (e.g., API Gateway) initiates the workflow and waits synchronously for the result. Synchronous Express Workflows run for up to 5 minutes, which far exceeds the 30-second payment requirement. They support high-throughput event rates — up to 100,000 state transitions per second — making them suitable for 500 concurrent payment requests. Pricing is per execution duration and number of state transitions, not per state (making them cheaper than Standard for high-volume, short-duration workflows). CloudWatch logging captures execution details.

**A is wrong** because Standard Workflows are designed for long-running, durable processes (up to 1 year) with exactly-once execution semantics. They are priced per state transition and are more expensive for high-frequency, short-duration workflows like payment processing. Standard Workflows do not natively support synchronous caller-waits-for-result execution without additional design patterns (e.g., waitForTaskToken callbacks). For a 30-second payment flow running 50,000 times per day, Standard Workflows are both architecturally over-engineered and more costly.

**C is wrong** because Asynchronous Express Workflows fire and forget — the caller receives an HTTP 200 immediately and cannot wait for the workflow result. The e-commerce API needs to return a synchronous payment authorization response (success or failure) to the customer. An async workflow cannot return the authorization result in the same API call, requiring a polling or callback pattern that adds latency and complexity.

**D is wrong** because recursive Lambda calls are an anti-pattern for workflow orchestration. AWS Lambda has a maximum execution duration of 15 minutes (with a recursion risk of exceeding limits), recursive Lambda invocations consume concurrency units for each nested level simultaneously, and there is no built-in state management, retry logic, error handling, or visual workflow observability. This approach re-invents Step Functions poorly.

### Key Facts

- Step Functions Express Synchronous: max 5 min, at-least-once semantics, caller blocks waiting for result, high throughput.
- Step Functions Express Asynchronous: max 5 min, at-least-once semantics, fire-and-forget, result via CloudWatch Logs only.
- Step Functions Standard: max 1 year, exactly-once semantics, full execution history, priced per state transition.
- Use Standard for long-running durable workflows; use Express (Synchronous) for high-volume, short API-backed workflows.
