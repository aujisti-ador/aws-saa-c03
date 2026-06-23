---
id: "cost-040"
domain: "cost-optimized"
service: "Glue"
difficulty: "hard"
type: "single"
options:
  A: "Use AWS Lambda to read the raw S3 files, apply transformations in Python, and write the output to a new S3 prefix. Trigger Lambda on a schedule using Amazon EventBridge Scheduler."
  B: "Use AWS Glue ETL jobs (Apache Spark-based) to read raw files from S3, apply complex transformations and joins across multiple datasets, write transformed output in Parquet format with partitioning, and catalog the schema in the Glue Data Catalog for Athena."
  C: "Use Amazon EMR with Apache Spark for all ETL transformations. Store transformed data in S3. Use EMR Serverless to eliminate cluster management."
  D: "Use AWS Glue DataBrew to visually build transformation recipes using a point-and-click interface, then run the recipe as a DataBrew job to transform and write the output to S3."
answer: ["B"]
tags: ["glue", "etl", "spark", "parquet", "data-catalog", "lambda", "data-transformation"]
---

A data engineering team needs to run nightly ETL jobs that: read 500 GB of raw CSV files from S3, join data across three datasets using complex join logic and window functions, apply schema normalization and data quality rules, write the output in partitioned Parquet format to S3, and make the schema discoverable for downstream Athena users. The team uses Python/PySpark and needs a managed service that handles Spark cluster provisioning automatically. Which service is MOST appropriate?

### Explanation

**B is correct.** AWS Glue is a fully managed serverless ETL service built on Apache Spark. Glue ETL jobs handle Spark cluster provisioning, scaling, and termination automatically — the team writes PySpark scripts without managing EC2 instances or EMR clusters. Glue natively supports reading from S3, joining large datasets using Spark's distributed processing, applying complex transformations, and writing partitioned Parquet output to S3. Glue integrates directly with the Glue Data Catalog, so the transformed schema is automatically discoverable by Athena. This matches all stated requirements and the team's PySpark expertise.

**A is wrong** because AWS Lambda is not suitable for 500 GB ETL jobs. Lambda has a maximum execution timeout of 15 minutes and a maximum memory of 10 GB — processing 500 GB of CSV data with complex joins and window functions in a single Lambda invocation is not feasible. Lambda can read files from S3 sequentially, but it cannot distribute a Spark job across workers. Lambda is appropriate for lightweight, event-driven transformations (e.g., validating a single record or transforming a small file), not large-scale batch ETL.

**C is wrong** because Amazon EMR with Apache Spark (including EMR Serverless) is a valid and powerful alternative for Spark-based ETL at scale. However, EMR Serverless requires the team to manage application configuration, Spark version selection, IAM roles, and job submission via API/CLI — it is more complex to operate than Glue for standard ETL patterns. Additionally, EMR Serverless does not natively integrate with the Glue Data Catalog for automatic schema registration (though it can be configured to do so). For teams whose primary need is managed PySpark ETL without cluster management, Glue is simpler.

**D is wrong** because AWS Glue DataBrew is a visual, no-code/low-code data preparation tool designed for data analysts and non-engineers. It provides a point-and-click interface for applying transformations using pre-built recipes. DataBrew does not support custom PySpark code, arbitrary join logic, or window functions — it is limited to its built-in transformation library. For a team with PySpark expertise needing custom join logic and window functions, DataBrew cannot meet the requirements.

### Key Facts

- AWS Glue ETL: serverless Spark, PySpark/Scala scripts, auto-provisioned DPUs (Data Processing Units).
- Glue Data Catalog: central metadata repository; Athena, Redshift Spectrum, and EMR can all query tables defined in the catalog.
- Lambda max timeout: 15 minutes; max memory: 10 GB — not suitable for distributed 500 GB data processing.
- Glue DataBrew: visual no-code transformation tool for analysts, not a PySpark development environment.
