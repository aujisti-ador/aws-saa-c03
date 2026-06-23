---
id: "perf-041"
domain: "performant"
service: "Athena"
difficulty: "medium"
type: "single"
options:
  A: "Load all S3 data into an Amazon RDS PostgreSQL instance and run SQL queries against the database."
  B: "Use AWS Glue to crawl the S3 data and create a Data Catalog, then use Amazon Athena to run interactive SQL queries directly against S3."
  C: "Provision an Amazon Redshift cluster, use COPY commands to load all S3 data into Redshift tables, then query from Redshift."
  D: "Deploy an Apache Spark cluster on Amazon EMR, load data into HDFS, and run Spark SQL queries."
answer: ["B"]
tags: ["athena", "glue", "data-catalog", "serverless", "s3", "analytics"]
---

A company stores several terabytes of raw JSON and Parquet log files in Amazon S3 organised by date partitions. A data analyst team needs to run ad-hoc SQL queries against the data to generate business reports. The queries are infrequent and unpredictable. The company wants no servers to provision or manage, no upfront cost, and charges only for the data scanned per query. Which solution meets these requirements?

### Explanation

**B is correct.** Amazon Athena is a serverless interactive query service that runs SQL directly against data stored in Amazon S3 — no infrastructure is provisioned or managed. You pay only for the amount of data scanned per query (approximately $5 per TB scanned), with no upfront or idle costs. AWS Glue Crawlers automatically discover the schema and partition structure of S3 data and register it in the Glue Data Catalog, which Athena uses as its metadata store. Together they provide a fully serverless, pay-per-query analytics stack that is ideal for infrequent, ad-hoc workloads.

**A is wrong** because loading data into RDS requires provisioning and maintaining a database instance, paying for compute continuously regardless of query frequency, and managing data ingestion pipelines. RDS is designed for OLTP, not analytical queries on terabytes of log data.

**C is wrong** because Amazon Redshift requires provisioning a cluster (ongoing compute cost) and loading data via COPY commands before queries can run. For infrequent, ad-hoc queries on S3 data, Athena is more cost-effective because you pay nothing when not querying and nothing to load data.

**D is wrong** because an EMR cluster requires provisioning, managing, and paying for EC2 instances, plus the operational overhead of configuring Spark and HDFS. EMR is appropriate for large-scale, complex data transformation pipelines — not for simple ad-hoc SQL on existing S3 data at minimal cost.
