---
id: "perf-050"
domain: "performant"
service: "API Gateway"
difficulty: "hard"
type: "single"
options:
  A: "Use Amazon API Gateway REST API with long-polling: clients send a GET request, the API holds the connection open for up to 29 seconds waiting for a message, then returns if available."
  B: "Use Amazon API Gateway WebSocket API: clients establish a persistent WebSocket connection. The server pushes notifications to connected clients in real time using the API Gateway Management API."
  C: "Use Amazon API Gateway HTTP API with server-sent events (SSE): the server streams events over a persistent HTTP connection. Lambda writes to an SSE stream that the client reads."
  D: "Use Amazon SQS with client polling: each client polls an SQS queue every second to check for new notifications, and Lambda writes messages to client-specific queues."
answer: ["B"]
tags: ["api-gateway", "websocket", "real-time", "bidirectional", "push-notifications"]
---

A collaborative document editing application requires real-time notifications: when one user edits a document, all other users viewing the same document must receive the change within 500 milliseconds without polling. The connection must be persistent, bidirectional (users can also send cursor position updates to the server), and the backend must be able to push messages to specific connected clients. Which architecture BEST meets these requirements?

### Explanation

**B is correct.** Amazon API Gateway WebSocket API enables persistent, bidirectional communication between clients and the backend. Clients establish a single WebSocket connection when they open the document. The backend (Lambda) can push messages to any connected client at any time using the API Gateway Management API (`POST /@connections/{connectionId}`). WebSocket connections are maintained by API Gateway, which stores connection IDs — the Lambda backend can look up all connections viewing a given document (e.g., from DynamoDB) and push the edit notification to each one in real time. This is the textbook use case for WebSocket APIs: real-time collaborative applications, live dashboards, and chat applications.

**A is wrong** because long-polling simulates real-time by holding HTTP connections open, but it is fundamentally a request-response model: the client must re-establish a new request after each response. This introduces reconnection latency, does not support server-initiated push without a pending request, and is not truly bidirectional (the server cannot push a message unless a client request is waiting). Long-polling cannot achieve the 500ms notification requirement reliably at scale.

**C is wrong** because API Gateway does not natively support server-sent events (SSE) or HTTP streaming responses. Lambda functions have a response timeout, and API Gateway is not designed for long-lived streaming HTTP responses. Lambda cannot maintain an open SSE stream to multiple clients simultaneously. Additionally, SSE is unidirectional (server to client only) — it does not support clients sending cursor position updates to the server over the same connection.

**D is wrong** because client polling (even at 1-second intervals) introduces up to 1 second of latency, violating the 500ms requirement. Polling also generates constant HTTP traffic even when there are no updates, wasting bandwidth and increasing costs. Managing per-client SQS queues for thousands of concurrent users is operationally complex and expensive. Polling is not a real-time architecture.

### Key Facts

- API Gateway WebSocket API maintains persistent connections; each connection gets a unique `connectionId`.
- Backend pushes to clients using: `POST https://{api-id}.execute-api.{region}.amazonaws.com/{stage}/@connections/{connectionId}`.
- Use route keys (`$connect`, `$disconnect`, `$default`, custom routes) to handle WebSocket lifecycle events.
- Store `connectionId` in DynamoDB keyed by document ID to look up all viewers when broadcasting changes.
