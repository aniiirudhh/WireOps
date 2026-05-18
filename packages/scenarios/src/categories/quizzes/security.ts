import type { ScenarioCard } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const securityQuizScenarios: ScenarioCard[] = [
  {
    id: "iam-fundamentals-quiz",
    title: "IAM Fundamentals",
    description: "Understand roles, users, policies, and the principle of least privilege in AWS Identity and Access Management.",
    xpReward: 100,
    category: "security",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Define an IAM Role" },
      { id: "q2", label: "Define an IAM User" },
      { id: "q3", label: "Explain what a policy defines" },
      { id: "q4", label: "Describe the principle of least privilege" }
    ],
    hints: [{ id: "iam-fundamentals-quiz-hint-1", text: "Roles are assumed by services or applications; users are permanent identities for humans or programs." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "c",
      "q2": ctx.quizAnswers?.["q2"] === "a",
      "q3": ctx.quizAnswers?.["q3"] === "b",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "IAM Fundamentals",
      description: "Master the building blocks of AWS access control before building secure architectures.",
      questions: [
        {
          id: "q1",
          question: "What is an IAM Role?",
          options: [
            { id: "a", label: "A permanent identity with long-term credentials for a human user" },
            { id: "b", label: "A group of users sharing the same permissions" },
            { id: "c", label: "A temporary identity with permissions that can be assumed by services, applications, or users" },
            { id: "d", label: "A set of IP address restrictions for API access" }
          ],
          correctOptionId: "c",
          explanation: "An IAM Role is an identity with permissions that can be assumed temporarily by AWS services (like EC2 or Lambda), applications, or users. Roles use short-lived credentials, making them more secure than long-term keys."
        },
        {
          id: "q2",
          question: "What is an IAM User?",
          options: [
            { id: "a", label: "A permanent identity associated with a person or application, with long-term credentials" },
            { id: "b", label: "A temporary session created for cross-account access" },
            { id: "c", label: "A managed policy that can be attached to multiple principals" },
            { id: "d", label: "An identity that can only be assumed by AWS services" }
          ],
          correctOptionId: "a",
          explanation: "An IAM User is a permanent identity in your AWS account, typically for a human or a service that needs long-term programmatic access. They have a username, password, and optionally access keys."
        },
        {
          id: "q3",
          question: "What does an IAM policy define?",
          options: [
            { id: "a", label: "The geographic regions where resources can be created" },
            { id: "b", label: "What actions are allowed or denied on which AWS resources" },
            { id: "c", label: "How long temporary credentials remain valid" },
            { id: "d", label: "Network routing rules between VPC subnets" }
          ],
          correctOptionId: "b",
          explanation: "An IAM policy is a JSON document that specifies which actions (e.g., s3:GetObject) are allowed or denied on which resources (e.g., a specific S3 bucket) under what conditions."
        },
        {
          id: "q4",
          question: "What is the principle of least privilege?",
          options: [
            { id: "a", label: "Granting administrator access by default and revoking as needed" },
            { id: "b", label: "Sharing credentials between multiple team members to reduce overhead" },
            { id: "c", label: "Encrypting all data at rest regardless of sensitivity" },
            { id: "d", label: "Granting only the minimum permissions needed to perform a task, and nothing more" }
          ],
          correctOptionId: "d",
          explanation: "Least privilege means giving an identity exactly the permissions it needs and no more. This limits the blast radius if credentials are compromised — a breached account can only access what it was authorized for."
        }
      ]
    }
  },
  {
    id: "network-security-quiz",
    title: "Network Security",
    description: "Learn how Security Groups, NACLs, and WAFs protect your cloud infrastructure.",
    xpReward: 110,
    category: "security",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Explain what a Security Group controls" },
      { id: "q2", label: "Describe how NACLs differ from Security Groups" },
      { id: "q3", label: "Identify what a WAF protects against" },
      { id: "q4", label: "Distinguish inbound from outbound rules" }
    ],
    hints: [{ id: "network-security-quiz-hint-1", text: "Security Groups are stateful (return traffic is automatic); NACLs are stateless (you must allow both directions)." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "a",
      "q2": ctx.quizAnswers?.["q2"] === "b",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "a"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "Network Security",
      description: "Understand the layers of AWS network security before designing secure VPC architectures.",
      questions: [
        {
          id: "q1",
          question: "What does an AWS Security Group control?",
          options: [
            { id: "a", label: "Inbound and outbound traffic at the resource level (e.g., EC2 instance)" },
            { id: "b", label: "DNS resolution for private hosted zones" },
            { id: "c", label: "IAM permissions for users accessing the VPC" },
            { id: "d", label: "Traffic between VPCs in different regions" }
          ],
          correctOptionId: "a",
          explanation: "Security Groups act as virtual firewalls at the resource level. They are stateful — if you allow an inbound request, the response is automatically allowed without an explicit outbound rule."
        },
        {
          id: "q2",
          question: "How do Network ACLs (NACLs) differ from Security Groups?",
          options: [
            { id: "a", label: "NACLs are attached to individual instances; Security Groups are attached to subnets" },
            { id: "b", label: "NACLs are stateless and operate at the subnet level; Security Groups are stateful and operate at the resource level" },
            { id: "c", label: "NACLs only control outbound traffic; Security Groups only control inbound traffic" },
            { id: "d", label: "NACLs require managed rules from AWS; Security Groups are fully custom" }
          ],
          correctOptionId: "b",
          explanation: "NACLs are stateless subnet-level firewalls — you must explicitly allow both inbound and outbound rules for a connection. Security Groups are stateful resource-level firewalls where return traffic is automatically allowed."
        },
        {
          id: "q3",
          question: "What does a WAF (Web Application Firewall) protect against?",
          options: [
            { id: "a", label: "Unauthorized IAM access and privilege escalation" },
            { id: "b", label: "DDoS attacks at the network layer (Layer 3/4)" },
            { id: "c", label: "Web exploits like SQL injection, cross-site scripting (XSS), and OWASP Top 10 threats" },
            { id: "d", label: "Unauthorized SSH access to EC2 instances" }
          ],
          correctOptionId: "c",
          explanation: "A WAF filters HTTP/HTTPS traffic at Layer 7. It inspects requests and blocks common web exploits like SQL injection, XSS, and other OWASP Top 10 vulnerabilities before they reach your application."
        },
        {
          id: "q4",
          question: "What is the difference between inbound and outbound security rules?",
          options: [
            { id: "a", label: "Inbound rules control traffic coming into a resource; outbound rules control traffic leaving a resource" },
            { id: "b", label: "Inbound rules are evaluated before outbound; outbound rules are higher priority" },
            { id: "c", label: "Inbound rules apply to public subnets only; outbound rules apply to private subnets" },
            { id: "d", label: "There is no difference — Security Groups treat all traffic the same" }
          ],
          correctOptionId: "a",
          explanation: "Inbound rules control what traffic is allowed to reach a resource (e.g., allow port 443 from the internet). Outbound rules control what traffic a resource is allowed to send out (e.g., allow port 443 to the internet for API calls)."
        }
      ]
    }
  }
];
