---
id: "perf-058"
domain: "performant"
service: "EC2"
difficulty: "medium"
type: "single"
options:
  A: "Port 25 is open by default on all EC2 instances and can be used freely for sending email"
  B: "Port 25 (SMTP) is restricted by default on EC2 instances; customers must submit a support request to have the restriction lifted"
  C: "Port 25 is restricted only on instances in the default VPC; custom VPC instances can use port 25 freely"
  D: "Port 25 is blocked at the internet gateway level and cannot be unblocked under any circumstances"
answer: ["B"]
tags: ["ec2", "port-25", "smtp", "email", "network"]
---

A startup is building an email notification service and plans to use EC2 instances to send emails directly on port 25. During testing, outbound SMTP connections on port 25 fail. What is the most likely cause and resolution?

### Explanation

**B is correct.** The AWS EC2 FAQ states: "Port 25 is typically used as the default SMTP port to send emails" and notes that AWS restricts this port by default as of January 7, 2020. Customers who need port 25 access must "request removal via support form." This restriction exists to prevent EC2 instances from being used for spam. The recommended alternative is to use Amazon SES (Simple Email Service) for sending email from EC2.

**A is wrong** because port 25 is explicitly restricted by default on EC2 instances since January 2020. Assuming it is open by default is a common misconfiguration that leads to failed email delivery.

**C is wrong** because the port 25 restriction applies to all EC2 instances regardless of whether they are in the default VPC or a custom VPC. The restriction is applied at the infrastructure level, not at the VPC level.

**D is wrong** because the restriction can be lifted. Customers who have a legitimate business need for port 25 outbound access can request removal of the restriction through the AWS Support Center. However, the recommended approach for sending email from EC2 is Amazon SES on port 587 or 465.
