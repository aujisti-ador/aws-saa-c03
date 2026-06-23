---
id: "perf-043"
domain: "performant"
service: "AWS Glue"
difficulty: "medium"
type: "single"
options:
  A: "Write a custom Python script to read CSV files from S3, transform them, and load them into Redshift using psycopg2."
  B: "Use AWS Glue to crawl the S3 source data, create a Glue ETL job to transform and load data into Amazon Redshift, and schedule the job with Glue triggers."
  C: "Use AWS Data Pipeline to orchestrate an EMR cluster that runs Hive scripts to transform and load the data."
  D: "Use Amazon Kinesis Data Firehose to stream CSV records from S3 to Redshift in real time."
answer: ["B"]
tags: ["glue", "etl", "redshift", "serverless", "data-transformation", "crawler"]
---

A company receives daily CSV data dumps from a partner system into Amazon S3. A data engineering team needs to transform the data (filter columns, join lookup tables, and convert formats) and load the result into Amazon Redshift for business intelligence reporting. The team wants a serverless, managed ETL solution with minimal infrastructure management and built-in scheduling. Which solution best meets these requirements?

### Explanation

**B is correct.** AWS Glue is a fully managed, serverless ETL service. The Glue Crawler automatically infers the schema of the S3 CSV files and registers them in the Glue Data Catalog. A Glue ETL job (written in PySpark or Spark Scala) performs the transformations — filtering, joining, format conversion — and loads the result directly into Amazon Redshift using the Glue Redshift connector. Glue triggers provide built-in scheduling (time-based or event-based). No servers are provisioned; Glue auto-scales the underlying Spark compute. This is the AWS-native, lowest-operational-overhead path for batch ETL from S3 to Redshift.

**A is wrong** because a custom Python script run on EC2 or Lambda requires managing compute infrastructure (or Lambda cold start/timeout limits for large files), handling retries and error logging manually, and building scheduling infrastructure. This is operationally heavier than a managed Glue job.

**C is wrong** because AWS Data Pipeline with EMR is a legacy orchestration approach that requires provisioning and managing EMR clusters (EC2 instances), writing Hive scripts, and dealing with cluster startup latency. It has significantly higher operational overhead than serverless Glue.

**D is wrong** because Amazon Kinesis Data Firehose is a streaming ingestion service designed for near-real-time data delivery. It cannot read data that already exists in S3 as static batch files, cannot perform complex multi-table joins, and is not a batch ETL tool.
