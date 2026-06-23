---
id: "perf-053"
domain: "performant"
service: "Athena"
difficulty: "hard"
type: "single"
options:
  A: "Use Amazon Athena — a serverless, interactive query service that runs SQL directly against data in S3 without loading it into a separate data store. Pay per query based on bytes scanned."
  B: "Use Amazon Redshift Spectrum — extends a Redshift cluster to query data in S3 using the cluster's compute nodes. Best when joining S3 data with data already in Redshift tables."
  C: "Use AWS Glue ETL to load the S3 data into Amazon Redshift, then use Redshift to run the analytical queries against the loaded data inside the cluster."
  D: "Use Amazon EMR with Apache Spark to read the S3 data and run the analytical queries using Spark SQL, then shut down the cluster after the query completes."
answer: ["A"]
tags: ["athena", "redshift-spectrum", "s3", "ad-hoc-queries", "serverless-analytics"]
---

A data analytics team receives daily log files in Apache Parquet format stored in Amazon S3. A business analyst needs to run ad hoc SQL queries against 90 days of data (approximately 2 TB) to investigate anomalies. Queries are run infrequently (a few times per week), there is no existing Redshift cluster, and the team wants to avoid provisioning or managing infrastructure. Which query service minimizes operational overhead for this use case?

### Explanation

**A is correct.** Amazon Athena is a serverless interactive query service that runs SQL directly on data stored in S3 using Presto/Trino. No infrastructure to provision, no clusters to manage, and no ETL to load data — Athena reads directly from S3. For infrequent ad hoc queries on Parquet-formatted data, Athena is ideal: Parquet is a columnar format that dramatically reduces bytes scanned (and therefore cost), and Athena charges only for bytes scanned per query. There is no minimum fee and no charge when not querying. An AWS Glue Data Catalog (or Athena's built-in catalog) defines the schema, and the analyst uses standard SQL.

**B is wrong** because Redshift Spectrum requires an existing Amazon Redshift cluster — it extends Redshift to query S3, but the cluster itself must be provisioned and paid for even when not in use. Since there is no existing Redshift cluster and queries are infrequent, provisioning a cluster just to use Spectrum adds unnecessary cost and management overhead. Spectrum is valuable when the team already has a Redshift cluster and wants to query cold S3 data alongside hot Redshift data.

**C is wrong** because loading 2 TB of S3 data into Redshift with Glue ETL adds: ETL development and maintenance cost, Redshift storage costs (2 TB in Redshift is significantly more expensive than S3), and Redshift compute costs (the cluster must be running). For infrequent ad hoc queries, this is operationally heavy and expensive. The data is already in S3 in a query-optimized Parquet format — there is no reason to move it.

**D is wrong** because Amazon EMR with Apache Spark is a powerful analytics platform for complex transformations and large-scale data processing, but it requires provisioning an EMR cluster (even if transient), configuring Spark, and managing cluster lifecycle. This is significantly more operational overhead than Athena for simple SQL queries. Spark SQL on EMR is appropriate for complex multi-step ETL pipelines, machine learning preprocessing, or queries that require custom code — not for a business analyst running ad hoc SQL on existing S3 data.

### Key Facts

- Athena pricing: $5 per TB of data scanned; Parquet/ORC columnar formats and partitioning reduce bytes scanned by 30–99%.
- Athena integrates with AWS Glue Data Catalog for schema management.
- Redshift Spectrum requires a Redshift cluster; Athena requires no infrastructure.
- Athena vs. Redshift Spectrum: use Athena when there is no Redshift cluster; use Spectrum when joining S3 cold data with Redshift hot data.
