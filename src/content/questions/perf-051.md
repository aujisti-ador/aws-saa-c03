---
id: "perf-051"
domain: "performant"
service: "Lambda"
difficulty: "hard"
type: "single"
options:
  A: "Configure the Lambda function's destination for failure to an SQS dead-letter queue (DLQ). Poll the DLQ with a separate Lambda function that logs the failure details and sends an alert."
  B: "Wrap the function logic in a try/catch block and explicitly call SNS.publish() within the catch block to send failure notifications synchronously before the function exits."
  C: "Configure Lambda Destinations: set the OnFailure destination to an SNS topic for alerting and the OnSuccess destination to a downstream SQS queue for the next pipeline stage. Lambda automatically routes event records to the appropriate destination after asynchronous invocation completes."
  D: "Enable Lambda function error handling with the ReservedConcurrency set to 0 on failure, which pauses new invocations until the on-call team manually investigates and resets the concurrency."
answer: ["C"]
tags: ["lambda-destinations", "async-invocation", "onFailure", "onSuccess", "event-driven", "error-handling"]
---

A Lambda function processes events asynchronously from an S3 event notification. On success, the processed result must be forwarded to an SQS queue for a downstream pipeline stage. On failure (after all retries are exhausted), an SNS topic must receive the failed event record including the error details so the on-call team can investigate. The team wants to implement this routing without modifying the Lambda function's application code. Which approach achieves both success and failure routing without code changes?

### Explanation

**C is correct.** Lambda Destinations is a feature specifically designed for asynchronous invocation routing without requiring changes to function code. You configure an OnSuccess destination (e.g., SQS queue) and an OnFailure destination (e.g., SNS topic) on the Lambda function itself. After the asynchronous invocation completes — either successfully or after exhausting all retries on failure — Lambda automatically routes the event record (including the original input and response or error details) to the appropriate destination. No try/catch blocks, no boto3 calls inside the function, and no separate DLQ polling Lambda are needed.

**A is wrong** because a Lambda DLQ (Dead Letter Queue) only handles failures — it has no OnSuccess routing capability. To also route successes to an SQS queue, additional code or infrastructure would be needed. More importantly, DLQ only receives the original event payload without the error context (Lambda Destinations includes richer metadata including the request context, response, and error information). DLQ is the older mechanism; Lambda Destinations supersedes it.

**B is wrong** because explicitly calling SNS within the catch block modifies the function's application code, which the question prohibits. This approach also introduces coupling between the business logic and notification infrastructure within the function, increases function execution time (synchronous SNS call on every failure), and does not handle cases where the function crashes or times out before reaching the catch block.

**D is wrong** because setting ReservedConcurrency to 0 throttles all new invocations — it does not handle failure notification or success routing. This would cause all subsequent S3 events to be dropped or routed to the function's DLQ (if configured), not to an SNS topic with error details. This is not an error-handling pattern; it is a traffic-stopping mechanism.

### Key Facts

- Lambda Destinations applies to asynchronous invocations (S3 events, SNS, EventBridge, async SDK invocations).
- Lambda Destinations does NOT apply to synchronous invocations (API Gateway, Application Load Balancer).
- Destination payload includes: requestContext, requestPayload, responseContext, responsePayload (success) or errorMessage/errorType (failure).
- Lambda Destinations supersedes the DLQ for async invocations; both can be configured simultaneously for backward compatibility.
