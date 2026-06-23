---
id: "perf-077"
domain: "performant"
service: "Lambda"
difficulty: "medium"
type: "single"
options:
  A: "Increase the Lambda function memory allocation to 10,240 MB"
  B: "Configure reserved concurrency on the critical function to guarantee a minimum execution capacity"
  C: "Configure reserved concurrency on the critical function to prevent it from consuming all account-level concurrency"
  D: "Enable Lambda Provisioned Concurrency on all functions in the account"
answer: ["C"]
tags: ["lambda", "reserved-concurrency", "concurrency", "throttling"]
---

A company runs multiple Lambda functions in the same AWS account. One function processes high-volume bulk data exports and frequently scales to hundreds of concurrent executions. A separate, latency-sensitive payment processing function occasionally fails to execute because the account's total concurrent execution limit has been exhausted by the export function. What should the architect configure to prevent this?

### Explanation

**C is correct.** Reserved concurrency serves two purposes: it sets a maximum concurrency limit for a specific function, preventing it from consuming all available account-level concurrency. By setting a reserved concurrency limit on the export function, the architect ensures that a pool of concurrency remains available for other functions like the payment processor. Reserved concurrency also guarantees that the reserved amount is exclusively available to the function it is applied to, protecting critical functions from being starved.

**A is wrong.** Increasing Lambda memory affects execution speed and CPU allocation, not concurrency limits. A function with more memory still competes for the same account-level concurrent execution quota. Memory allocation does not prevent the export function from exhausting the account's concurrency.

**B is wrong.** Reserved concurrency does guarantee minimum capacity for the function it's applied to, but the correct application here is to limit the export function — not reserve capacity for the payment processor. The question asks how to prevent the export function from exhausting the shared pool. Limiting the exporter is the right action.

**D is wrong.** Provisioned Concurrency pre-initializes function instances to eliminate cold starts — it is for latency optimization, not for controlling the distribution of concurrent executions across functions. It also comes with additional cost and does not solve the account-limit exhaustion problem.
