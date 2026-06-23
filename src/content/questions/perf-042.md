---
id: "perf-042"
domain: "performant"
service: "Redshift"
difficulty: "hard"
type: "single"
options:
  A: "Use Amazon Redshift COPY command to load all historical S3 data into Redshift tables before querying."
  B: "Use Redshift Spectrum to define external tables over the S3 data and join them with Redshift local tables in a single SQL query."
  C: "Use Amazon Athena to query S3 and a separate Redshift query for local data, then union results in the application layer."
  D: "Move all historical data from S3 into Redshift using AWS Glue ETL jobs to enable a single query engine."
answer: ["B"]
tags: ["redshift", "redshift-spectrum", "s3", "external-tables", "analytics", "data-lake"]
---

A company has two years of historical transaction data stored in Amazon S3 as Parquet files and the last six months of hot data in Amazon Redshift. Analysts need to run single SQL queries that join historical S3 data with recent Redshift data for trend analysis. Loading all S3 data into Redshift is not feasible due to cost and storage limits. Which feature enables analysts to query both datasets in a single query without data movement?

### Explanation

**B is correct.** Amazon Redshift Spectrum allows Redshift to query data stored in Amazon S3 directly, without loading it into Redshift storage. By creating external tables in the Glue Data Catalog (or Redshift's own external schema), analysts can write a single SQL query in Redshift that joins local Redshift tables (recent data) with Redshift Spectrum external tables (historical S3 Parquet data). Spectrum pushes predicate and projection pushdown to the S3 layer, scales compute automatically for S3 queries, and returns a unified result set — no data movement required.

**A is wrong** because loading two years of S3 data into Redshift via COPY is exactly what the requirement says is not feasible due to cost and storage limits. This approach moves the data unnecessarily.

**C is wrong** because running separate queries in Athena and Redshift and joining in the application layer is complex, error-prone, and slow. It requires the application to fetch large intermediate result sets, handle join logic in code, and manage data types across two different engines. A single SQL JOIN in Redshift Spectrum is far simpler and more performant.

**D is wrong** because moving all historical S3 data into Redshift using Glue ETL violates the constraint that loading S3 data into Redshift is not feasible. It also incurs Glue job cost and processing time for the initial load and ongoing incremental loads.
