---
id: "cost-076"
domain: "cost-optimized"
service: "Cost Management"
difficulty: "hard"
type: "single"
options:
  A: "Enable AWS Trusted Advisor on the Basic support plan; all cost optimization checks are available at no additional charge"
  B: "Enable AWS Cost Explorer and configure it to display cost by resource tag to achieve per-team cost attribution"
  C: "Enforce consistent resource tagging using AWS Organizations Tag Policies, activate cost allocation tags in Billing, and use Cost Explorer to filter and group costs by team tag for showback reports"
  D: "Use AWS Service Catalog to restrict resource provisioning to pre-approved, tagged templates"
answer: ["C"]
tags: ["cost-allocation-tags", "tagging", "showback", "cost-explorer", "organizations"]
---

A company with 20 engineering teams shares a single AWS account. Leadership wants to implement a cost showback model where each team receives a monthly report of their AWS spend broken down by service. Currently, resources are not consistently tagged and the billing team cannot attribute costs to individual teams. What combination of steps should a solutions architect recommend to enable per-team cost attribution in the MOST complete and scalable way?

### Explanation

**C is correct.** This is a three-step process for enabling cost showback: (1) AWS Organizations Tag Policies enforce consistent tagging standards (e.g., `Team: payments`) across all resources in the account or organization, preventing untagged resources. (2) In the AWS Billing console, cost allocation tags must be explicitly activated — only activated tags appear in Cost Explorer filters and in the detailed billing report CSV. (3) Once tags are activated and resources are tagged, Cost Explorer can group and filter costs by the team tag, enabling per-team spend breakdowns exportable as monthly reports. This combination is the AWS-recommended approach for multi-team cost attribution.

**A is wrong** because AWS Trusted Advisor cost optimization checks (beyond the seven core checks) require Business or Enterprise Support plans. The Basic and Developer support plans have access to only a small subset of Trusted Advisor checks. Additionally, Trusted Advisor does not provide per-team cost attribution — it identifies optimization opportunities like unused resources, not billing attribution.

**B is wrong** because Cost Explorer can filter by resource tags, but if tags are not consistently applied to resources in the first place, Cost Explorer will show large amounts of untagged (unattributable) spend. Cost Explorer is the analysis layer; the prerequisite is enforcing and activating tags first. Without Tag Policies and tag activation in Billing, Cost Explorer-by-tag reports are incomplete and unreliable.

**D is wrong** because AWS Service Catalog controls which resources teams can provision from approved templates and can enforce tagging in templates. However, it does not prevent teams from creating resources outside of Service Catalog (e.g., via console or CLI directly), so it does not guarantee tagging compliance at scale. Tag Policies in Organizations apply enforcement more broadly across all provisioning mechanisms.
