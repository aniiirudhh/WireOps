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
    briefing: {
      situation: "A new hire just asked why the deploy script has an access key in it, and the honest answer is 'because nobody on the team fully understands IAM, so we use keys for everything'. That sentence is in the audit findings now.",
      role: "You're fixing the team's understanding before fixing the scripts — the concepts decide the cleanup.",
      constraint: "Four pieces: users, roles, policies, least privilege. Confusing users with roles is exactly how keys end up in scripts.",
      question: "Who should have an identity, what should assume one, and how much should either be allowed to do?"
    },
    activation: {
      prior_knowledge: "You know logins and permissions exist. IAM formalizes them: identities (users/roles) and documents describing what identities may do (policies).",
      mental_model: "A film set: users are named crew with permanent badges; roles are costumes anyone authorized can wear for a scene and must return after; policies are the script saying what each costume is allowed to do on set; least privilege means the lighting tech's badge doesn't open the vault.",
      misconception_warning: "Common mistake: creating a user (permanent credentials) where a role (temporary, assumed) belongs. Services and scripts should wear costumes, not carry badges — badges leak."
    },
    demonstration: {
      type: "worked_example",
      content: "Worked example: the deploy script gets an IAM role with a policy allowing exactly s3:PutObject on the deploy bucket. No user, no long-lived key, nothing else permitted. If the script is compromised, the attacker can upload files to one bucket — not read your database.",
      caption: "Least privilege is measured by what a compromise CAN'T do."
    },
    integration: {
      summary: "You separated identities from assumable roles and scoped both with policies under least privilege.",
      real_world: "The key-in-script anti-pattern is among the most common breach root causes; roles + scoped policies are the standard cure across every cloud provider.",
      tradeoff: "Fine-grained policies are verbose and need maintenance as systems change. Coarse policies are convenient and exactly how 'the intern's key could delete prod' happens.",
      next_step: "Apply these ideas as architecture in IAM Secure Compute.",
      connects_to: ["iam-secure-compute"]
    },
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
    briefing: {
      situation: "An instance got probed from the internet last night. The postmortem question — 'wait, what was actually allowed to reach it?' — produced three different answers from three engineers, because security groups, NACLs, and the WAF all touch the same traffic.",
      role: "You're untangling the three layers so the next 'what was allowed?' has one answer.",
      constraint: "Know each layer's job: security groups (instance-level, stateful), NACLs (subnet-level, stateless), WAF (application-level, content-aware) — and which direction each rule faces.",
      question: "A packet arrives at your app: which three checkpoints does it pass, and what does each one judge it on?"
    },
    activation: {
      prior_knowledge: "You know firewalls allow or deny traffic. Cloud splits that one idea across three layers operating on different scopes and information.",
      mental_model: "Getting into a secure office: the NACL is the building's street door policy (crude, checks everyone in AND out separately), the security group is the badge reader on your office (remembers it let you in, so your exit is automatic), and the WAF is the receptionist reading the contents of packages for anything dangerous.",
      misconception_warning: "Common mistake: forgetting NACLs are stateless. A security group auto-allows return traffic; a NACL needs explicit rules both directions — 'inbound works but responses vanish' is the classic stateless-NACL symptom."
    },
    demonstration: {
      type: "worked_example",
      content: "Worked example: an HTTPS request from the internet. NACL on the public subnet allows inbound 443 and outbound ephemeral ports (both rules needed — stateless). The instance's security group allows inbound 443 from the LB only; the response flows automatically (stateful). The WAF, meanwhile, has already rejected the request with a SQL-injection payload before it reached either.",
      caption: "Three layers, three scopes, three different questions asked of one packet."
    },
    integration: {
      summary: "You mapped the layered model: subnet rules, instance rules, content rules — and the stateful/stateless split.",
      real_world: "Defense in depth is exactly this stacking; misconfigured layer interactions (NACL silently dropping return traffic, SG open to 0.0.0.0/0 'temporarily') account for a large share of cloud security incidents.",
      tradeoff: "Three layers means three places to misconfigure and three places to check when traffic mysteriously fails. Most teams keep NACLs simple and put the nuance in security groups for precisely that reason.",
      next_step: "Put the layers to work in WAF & DDoS Protection.",
      connects_to: ["waf-ddos-protection"]
    },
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
