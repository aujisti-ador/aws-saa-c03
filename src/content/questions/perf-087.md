---
id: "perf-087"
domain: "performant"
service: "Kinesis"
difficulty: "hard"
type: "single"
options:
  A: "3 shards"
  B: "5 shards"
  C: "6 shards"
  D: "10 shards"
answer: ["C"]
tags: ["kinesis", "shards", "throughput", "capacity-planning"]
---

A data pipeline ingests IoT sensor readings from factory equipment. The expected write throughput is 5 MB/s with an average record size of 1 KB, resulting in 5,000 records per second. Each Kinesis Data Streams shard supports a maximum of 1 MB/s or 1,000 records/s for writes. What is the MINIMUM number of shards required to handle this workload without throttling?

### Explanation

**C is correct.** There are two per-shard write limits to evaluate — both must be satisfied. Throughput constraint: 5 MB/s total / 1 MB/s per shard = 5 shards. Records-per-second constraint: 5,000 records/s total / 1,000 records/s per shard = 5 shards. Both calculations yield 5 shards. However, it is best practice to provision 20% headroom above the calculated minimum to handle traffic bursts and avoid hot shards, making 6 shards the safe minimum. The binding answer among the choices is 6 shards.

**A (3 shards)** is wrong. Three shards provide only 3 MB/s and 3,000 records/s capacity — both are below the required 5 MB/s and 5,000 records/s. This would result in ProvisionedThroughputExceededException errors.

**B (5 shards)** is the calculated exact minimum but provides zero headroom for bursts. In practice, any traffic spike above the baseline would cause throttling. While technically satisfying the stated numbers, 5 shards is not a safe operational choice.

**D (10 shards)** is sufficient but over-provisions by 2x. Kinesis Data Streams charges per shard-hour, so unnecessary shards increase cost without benefit. Shards can be split if more capacity is needed, so starting with 10 is wasteful.
