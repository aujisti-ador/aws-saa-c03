---
id: "perf-033"
domain: "performant"
service: "Lambda"
difficulty: "medium"
type: "single"
options:
  A: "Set Reserved Concurrency to 0 on non-critical functions so that all available Lambda capacity is preserved for the critical function."
  B: "Configure the critical Lambda function with a high Reserved Concurrency limit to guarantee it always has capacity."
  C: "Enable Provisioned Concurrency on the critical function and set Reserved Concurrency to isolate it from account-level throttling."
  D: "Use an SQS queue as an event source for the critical function to buffer requests and prevent throttling."
answer: ["B"]
tags: ["lambda", "reserved-concurrency", "throttling", "concurrency"]
---

A company runs dozens of Lambda functions in a single AWS account. One critical payment-processing function is occasionally throttled because other functions consume all available concurrency in the account (default account limit is 1,000 concurrent executions). The team wants to guarantee that the payment function always has enough concurrency available without eliminating other functions' ability to scale. Which configuration BEST protects the payment function from account-level throttling?

### Explanation

**B is correct.** Reserved Concurrency allocates a fixed portion of the account's concurrency pool exclusively to one function. If the payment function has Reserved Concurrency of 200, it is guaranteed those 200 concurrent executions regardless of how many other functions are running. Other functions collectively share the remaining 800 (minus any other reserved concurrency). This directly prevents account-level throttling of the critical function while still allowing other functions to operate within their share.

**A is wrong** because setting Reserved Concurrency to 0 on other functions throttles them completely — they cannot execute at all. This is an extreme measure that "eliminates other functions' ability to scale," which the question explicitly says must be avoided. It is operationally disruptive and inappropriate for protecting one critical function.

**C is wrong** because Provisioned Concurrency pre-warms execution environments and is primarily used to eliminate cold starts. While Provisioned Concurrency does reserve capacity, using both Provisioned and Reserved Concurrency together for throttling protection is over-engineered for this scenario. Reserved Concurrency alone is the targeted, appropriate solution for concurrency isolation without adding the cost of pre-warmed environments.

**D is wrong** because adding an SQS queue changes the invocation model to asynchronous — the payment function would no longer process requests synchronously in real time. Payment processing typically requires synchronous responses to confirm transactions. SQS also introduces processing delay and changes the error handling model significantly.
