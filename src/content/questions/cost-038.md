---
id: "cost-038"
domain: "cost-optimized"
service: "Systems Manager"
difficulty: "medium"
type: "single"
options:
  A: "Use AWS Secrets Manager for all parameters; the automatic rotation feature reduces operational cost over time."
  B: "Store non-sensitive configuration in Systems Manager Parameter Store Standard tier (free) and store sensitive credentials in Secrets Manager only where automatic rotation is required."
  C: "Store all parameters in Systems Manager Parameter Store Advanced tier to enable parameter policies and higher throughput."
  D: "Store all credentials in DynamoDB with KMS encryption; use a Lambda function to retrieve and inject them into applications."
answer: ["B"]
tags: ["ssm", "parameter-store", "secrets-manager", "cost-optimization", "credentials", "configuration"]
---

A company has hundreds of microservices that each read configuration values at startup. Configuration includes non-sensitive settings (environment names, feature flags, API URLs) and a smaller set of sensitive credentials (database passwords, third-party API keys). The company wants to minimise the cost of configuration management while ensuring sensitive credentials support automatic rotation. Which approach is most cost-effective?

### Explanation

**B is correct.** AWS Systems Manager Parameter Store Standard tier is free — there is no charge for storing or retrieving Standard parameters (up to 10,000 parameters, 4 KB size each). Non-sensitive configuration (feature flags, environment names, URLs) should go here. AWS Secrets Manager charges approximately $0.40 per secret per month plus $0.05 per 10,000 API calls, but it provides built-in automatic rotation for RDS and other services. Placing only the sensitive credentials that require rotation in Secrets Manager minimises Secrets Manager cost while still meeting the rotation requirement. This tiered approach optimises cost by using the right tool for each class of configuration.

**A is wrong** because using Secrets Manager for *all* parameters — including non-sensitive configuration — incurs unnecessary cost. Secrets Manager charges per secret per month. Hundreds of microservices with many configuration keys in Secrets Manager would accumulate significant charges for parameters that do not need encryption or rotation.

**C is wrong** because Parameter Store Advanced tier is a paid tier ($0.05 per parameter per month) that enables parameter policies (expiry, notification) and higher API throughput. Using the Advanced tier for all parameters — especially non-sensitive ones — incurs cost that is avoidable by using the free Standard tier for non-sensitive configuration.

**D is wrong** because storing credentials in DynamoDB with KMS and a Lambda retriever is a custom-built secrets management system. It adds engineering complexity (building the rotation logic, securing the Lambda, managing KMS keys), operational overhead (monitoring, error handling), and does not offer built-in rotation. This approach is more expensive in engineering time and AWS service costs than using managed Parameter Store and Secrets Manager.
