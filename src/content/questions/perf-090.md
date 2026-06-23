---
id: "perf-090"
domain: "performant"
service: "Kinesis"
difficulty: "hard"
type: "single"
options:
  A: "Disable KPL aggregation to reduce the number of records buffered before transmission"
  B: "Set RecordMaxBufferedTime to 0 ms to force immediate record transmission without batching"
  C: "Replace KPL with direct PutRecord API calls to avoid batching overhead"
  D: "Increase the KPL RecordMaxBufferedTime to batch more records per request and reduce API costs"
answer: ["B"]
tags: ["kinesis", "kpl", "latency", "batching", "RecordMaxBufferedTime"]
---

A financial trading application uses the Kinesis Producer Library (KPL) to publish trade events to a Kinesis Data Stream. The team notices that trade events are delayed by 100–200 ms before appearing in the stream, causing downstream consumers to receive data later than expected for real-time risk calculations. An engineer explains that KPL's default batching behavior is causing the delay. What change eliminates this buffering delay?

### Explanation

**B is correct.** The KPL's RecordMaxBufferedTime parameter controls how long records are buffered before being sent to Kinesis. The default is 100 ms, which causes the observed latency — KPL waits up to 100 ms to accumulate records into efficient batches (aggregation) before sending. Setting RecordMaxBufferedTime to 0 (or a very low value like 1 ms) forces KPL to transmit records immediately with minimal buffering. The trade-off is higher API call volume (less aggregation = more PutRecords calls), but latency drops to near-zero buffering delay.

**A is wrong.** Disabling KPL aggregation stops KPL from packing multiple logical records into a single Kinesis record, but RecordMaxBufferedTime still applies — KPL may still buffer for up to 100 ms waiting to fill a batch. Disabling aggregation alone does not eliminate the buffering delay.

**C is wrong.** The PutRecord API (singular) sends one record per call without buffering, which does eliminate batching latency. However, replacing KPL entirely is more disruptive than simply configuring RecordMaxBufferedTime. Additionally, losing KPL's retry logic and metrics is a regression in reliability. The KPL configuration change is the correct targeted fix.

**D is wrong.** Increasing RecordMaxBufferedTime would increase buffering delay further — the opposite of what is needed. A higher value means KPL waits longer before sending, accumulating more records per request. This reduces API costs but worsens latency, which is unacceptable for real-time risk calculations.
