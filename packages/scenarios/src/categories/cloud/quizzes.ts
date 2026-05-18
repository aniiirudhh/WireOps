import type { ScenarioCard } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const cloudQuizScenarios: ScenarioCard[] = [
  {
    id: "cloud-fundamentals-quiz",
    title: "Cloud Fundamentals",
    description: "Test your understanding of core AWS cloud concepts before diving into architecture scenarios.",
    xpReward: 90,
    category: "cloud",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Recognize a VPC as the network boundary for cloud resources" },
      { id: "q2", label: "Recognize EC2 as the foundational compute service" },
      { id: "q3", label: "Choose the managed relational database service for structured app data" },
      { id: "q4", label: "Recognize load balancing as traffic distribution for availability" }
    ],
    hints: [
      { id: "cloud-fundamentals-quiz-hint-1", text: "Before answering, ask which problem the service solves: networking boundary, compute, persistent data, or traffic distribution." }
    ],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "b",
      "q2": ctx.quizAnswers?.["q2"] === "c",
      "q3": ctx.quizAnswers?.["q3"] === "a",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "A new hire is joining your platform team next week. Before they touch production diagrams, you want to know whether they can distinguish the basic building blocks of a cloud system.",
      role: "You're the onboarding engineer doing a quick readiness check.",
      constraint: "This is not a memorization trap. The learner should show that they understand what each foundational service does in a system.",
      question: "Can you map the core AWS building blocks to the jobs they actually perform in an application architecture?"
    },
    activation: {
      prior_knowledge: "You should already have a rough sense of networking, compute, storage, and traffic flow, even if you are still shaky on AWS terminology.",
      mental_model: "Treat the stack like a building: VPC is the fenced property, EC2 is the machine room doing work, RDS is the filing room for structured records, and the load balancer is the doorman spreading guests across available entrances.",
      misconception_warning: "Common mistake: learning service acronyms as isolated trivia. The important skill is connecting each service to its job in a running system."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference frame: Users reach a load balancer, the load balancer sends traffic to EC2 instances, those instances live inside a VPC, and the application persists relational records in RDS. Read each question through that architecture lens.",
      caption: "Use the architecture roles, not brand familiarity, to answer."
    },
    integration: {
      summary: "You confirmed the four cloud primitives that show up in almost every starter architecture: network boundary, compute, managed relational data, and traffic distribution.",
      real_world: "These are the concepts teams expect you to carry into design reviews, incident calls, and migration work. Clear understanding here speeds up every later architecture conversation.",
      tradeoff: "Foundational services are easy to memorize by name, but real value comes from knowing when each one is the right fit and where it sits in the request path.",
      next_step: "Use these primitives in context by moving into a wiring scenario like Basic Deployment or 3-Tier Web Architecture.",
      connects_to: ["basic-deployment"]
    },
    scene: {
      modality: "quiz",
      title: "Cloud Fundamentals",
      description: "Four foundational questions about core AWS services. Get them right to unlock advanced cloud scenarios.",
      questions: [
        {
          id: "q1",
          question: "What is a VPC (Virtual Private Cloud)?",
          options: [
            { id: "a", label: "A virtual machine instance" },
            { id: "b", label: "An isolated network you define in the cloud" },
            { id: "c", label: "A managed database service" },
            { id: "d", label: "A content delivery network" }
          ],
          correctOptionId: "b",
          explanation: "A VPC is a logically isolated section of the AWS cloud where you launch resources in a virtual network that you define, controlling IP ranges, subnets, and routing."
        },
        {
          id: "q2",
          question: "What does EC2 stand for?",
          options: [
            { id: "a", label: "Elastic Container Cluster" },
            { id: "b", label: "Elastic Cache Compute" },
            { id: "c", label: "Elastic Compute Cloud" },
            { id: "d", label: "Extended Cloud Compute" }
          ],
          correctOptionId: "c",
          explanation: "EC2 stands for Elastic Compute Cloud. It provides resizable virtual servers (instances) in the cloud, letting you scale compute capacity up or down as needed."
        },
        {
          id: "q3",
          question: "Which AWS service is a managed relational database?",
          options: [
            { id: "a", label: "RDS (Relational Database Service)" },
            { id: "b", label: "S3 (Simple Storage Service)" },
            { id: "c", label: "EC2 (Elastic Compute Cloud)" },
            { id: "d", label: "Lambda" }
          ],
          correctOptionId: "a",
          explanation: "RDS is a managed relational database service that supports engines like MySQL, PostgreSQL, and Aurora. AWS handles patching, backups, and failover automatically."
        },
        {
          id: "q4",
          question: "What does a load balancer do?",
          options: [
            { id: "a", label: "Stores and retrieves objects" },
            { id: "b", label: "Caches database queries" },
            { id: "c", label: "Runs serverless functions" },
            { id: "d", label: "Distributes incoming traffic across multiple servers" }
          ],
          correctOptionId: "d",
          explanation: "A load balancer distributes incoming application traffic across multiple targets (e.g., EC2 instances) to improve availability and fault tolerance."
        }
      ]
    }
  },
  {
    id: "aws-storage-services-quiz",
    title: "AWS Storage Services",
    description: "Learn when to use S3, EBS, and RDS — the three pillars of AWS storage.",
    xpReward: 100,
    category: "cloud",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Recognize object storage as the right fit for files and assets" },
      { id: "q2", label: "Recognize block storage as the attached disk for an instance" },
      { id: "q3", label: "Recognize managed relational storage as the right fit for structured SQL data" },
      { id: "q4", label: "Recall why S3 durability is central to backup and asset design" }
    ],
    hints: [
      { id: "aws-storage-services-quiz-hint-1", text: "Ask how the application reads the data: as files and objects, as a mounted disk, or as rows queried with SQL." }
    ],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "a",
      "q2": ctx.quizAnswers?.["q2"] === "b",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your team keeps making expensive storage choices during design reviews: app uploads end up on EBS, relational records get suggested for S3, and backups are planned without understanding durability guarantees.",
      role: "You're the reviewer tightening the team's storage instincts before the next architecture sprint.",
      constraint: "The learner needs to choose by access pattern and data shape, not by whichever service name sounds familiar.",
      question: "Which AWS storage service fits object files, instance-attached disks, and structured relational data?"
    },
    activation: {
      prior_knowledge: "You should know the difference between unstructured files, block devices mounted to machines, and relational data accessed with queries and transactions.",
      mental_model: "Think of S3 as a warehouse of labeled boxes, EBS as a hard drive bolted into one machine, and RDS as a staffed records office where you ask structured questions about rows and relationships.",
      misconception_warning: "Common mistake: grouping all persistence services together as 'storage' without asking how the application needs to read, write, query, or attach the data."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference rule: user uploads, backups, and static assets map to object storage; an EC2 boot disk or database volume maps to block storage; application records that need SQL filtering, joins, and transactions map to a relational database.",
      caption: "Classify by access pattern first, then by cost or convenience."
    },
    integration: {
      summary: "You reinforced one of the most common architecture judgment calls in AWS: matching the storage service to the way the application actually consumes data.",
      real_world: "Misclassified storage choices are a frequent source of cost waste, poor performance, and awkward migrations. Teams that get this right early avoid a lot of accidental complexity later.",
      tradeoff: "Generalizing all persistence as 'storage' feels simple, but it hides major differences in queryability, attachment model, durability, and operational burden.",
      next_step: "Use the same storage reasoning in a larger architecture by moving into Static Site on AWS or Caching Tier Architecture.",
      connects_to: ["static-site-s3"]
    },
    scene: {
      modality: "quiz",
      title: "AWS Storage Services",
      description: "Understand the differences between S3, EBS, and RDS to choose the right storage for each workload.",
      questions: [
        {
          id: "q1",
          question: "Which AWS service is designed for object storage (files, images, backups)?",
          options: [
            { id: "a", label: "S3 (Simple Storage Service)" },
            { id: "b", label: "EBS (Elastic Block Store)" },
            { id: "c", label: "RDS" },
            { id: "d", label: "ElastiCache" }
          ],
          correctOptionId: "a",
          explanation: "S3 is AWS's object storage service, ideal for storing and retrieving any amount of data such as images, backups, logs, and static website assets."
        },
        {
          id: "q2",
          question: "Which storage type is a network-attached disk directly mounted to an EC2 instance?",
          options: [
            { id: "a", label: "S3" },
            { id: "b", label: "EBS (Elastic Block Store)" },
            { id: "c", label: "Glacier" },
            { id: "d", label: "DynamoDB" }
          ],
          correctOptionId: "b",
          explanation: "EBS provides block-level storage volumes that attach to EC2 instances like a physical hard drive, used for the OS filesystem, databases, and application data."
        },
        {
          id: "q3",
          question: "When should you use RDS instead of S3?",
          options: [
            { id: "a", label: "When storing large media files" },
            { id: "b", label: "When hosting a static website" },
            { id: "c", label: "When your data has structured rows and needs SQL queries" },
            { id: "d", label: "When archiving infrequently accessed data" }
          ],
          correctOptionId: "c",
          explanation: "RDS is for structured, relational data that needs SQL query support, ACID transactions, and relationships between tables. S3 is for unstructured object storage."
        },
        {
          id: "q4",
          question: "What is the durability guarantee of Amazon S3?",
          options: [
            { id: "a", label: "99.9% (three nines)" },
            { id: "b", label: "99.99% (four nines)" },
            { id: "c", label: "99.999% (five nines)" },
            { id: "d", label: "99.999999999% (eleven nines)" }
          ],
          correctOptionId: "d",
          explanation: "S3 is designed for 99.999999999% (11 nines) durability by redundantly storing objects across multiple devices in multiple facilities within a region."
        }
      ]
    }
  },
  {
    id: "high-availability-concepts-quiz",
    title: "High Availability Concepts",
    description: "Understand Multi-AZ, RPO, RTO, and failover — the foundations of resilient cloud systems.",
    xpReward: 120,
    category: "cloud",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Recognize Multi-AZ as a failover and availability pattern, not horizontal scaling" },
      { id: "q2", label: "Recognize RPO as the tolerance for lost data after an incident" },
      { id: "q3", label: "Recognize RTO as the tolerance for downtime before recovery" },
      { id: "q4", label: "Recognize failover as the cutover from a failed primary to a healthy standby" }
    ],
    hints: [
      { id: "high-availability-concepts-quiz-hint-1", text: "Anchor each term to a failure question: 'How much data can we lose?', 'How long can we be down?', and 'What happens when the primary dies?'" }
    ],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "b",
      "q2": ctx.quizAnswers?.["q2"] === "a",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "b"
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your team is about to redesign a customer-facing service for resilience, but the planning meeting keeps collapsing because people use Multi-AZ, RPO, RTO, and failover interchangeably.",
      role: "You're the platform lead aligning the vocabulary before any architecture decisions get made.",
      constraint: "The team needs usable operational language, not fuzzy jargon. If the terms are wrong, the resilience design will be wrong too.",
      question: "Can you distinguish the core availability concepts well enough to reason about what actually happens during an outage?"
    },
    activation: {
      prior_knowledge: "You should know that systems fail in different ways: infrastructure can go down, data can lag or disappear, and recovery can be fast or slow depending on design choices.",
      mental_model: "Think of disaster recovery as four separate questions: Where is the standby? How much work might disappear? How long can the business wait? Who takes over when the main system fails?",
      misconception_warning: "Common mistake: treating Multi-AZ as a performance feature. It is primarily an availability and failover pattern, not a magic way to get more throughput from a primary database."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference frame: a primary database runs in one Availability Zone, a synchronized standby waits in another, and the application reconnects after a failover. RPO describes how much data could be lost in that handoff; RTO describes how long users wait for service restoration.",
      caption: "Map each term to a concrete failure scenario before choosing an answer."
    },
    integration: {
      summary: "You clarified the operating vocabulary that teams need before they can design or debate a resilient cloud system intelligently.",
      real_world: "Architecture reviews, disaster recovery runbooks, and SLA negotiations all rely on these terms. When teams mix them up, they usually buy the wrong redundancy or set the wrong business expectations.",
      tradeoff: "High availability language sounds simple, but each term commits the business to cost, complexity, and recovery expectations. Better terminology leads to better architecture tradeoffs.",
      next_step: "Take these concepts into practice by wiring a resilient stack in High Availability or Disaster Recovery Failover.",
      connects_to: ["high-availability"]
    },
    scene: {
      modality: "quiz",
      title: "High Availability Concepts",
      description: "Master the vocabulary of resilience before designing fault-tolerant architectures.",
      questions: [
        {
          id: "q1",
          question: "What does deploying a database in Multi-AZ provide?",
          options: [
            { id: "a", label: "Lower database query latency" },
            { id: "b", label: "Automatic failover to a standby in another Availability Zone" },
            { id: "c", label: "Horizontal read scaling across regions" },
            { id: "d", label: "Reduced storage costs" }
          ],
          correctOptionId: "b",
          explanation: "Multi-AZ synchronously replicates your primary database to a standby in a different AZ. On failure, AWS automatically fails over to the standby, minimizing downtime."
        },
        {
          id: "q2",
          question: "What does RPO (Recovery Point Objective) measure?",
          options: [
            { id: "a", label: "The maximum acceptable amount of data loss, measured in time" },
            { id: "b", label: "How quickly the system recovers after an outage" },
            { id: "c", label: "The number of replicas required" },
            { id: "d", label: "The geographic distance between data centers" }
          ],
          correctOptionId: "a",
          explanation: "RPO defines how much data loss is acceptable. An RPO of 1 hour means you can afford to lose up to 1 hour of data. Lower RPO requires more frequent backups or synchronous replication."
        },
        {
          id: "q3",
          question: "What does RTO (Recovery Time Objective) measure?",
          options: [
            { id: "a", label: "Maximum data loss in a disaster" },
            { id: "b", label: "Cost of running redundant infrastructure" },
            { id: "c", label: "The maximum acceptable downtime before the system must be restored" },
            { id: "d", label: "Time between health checks" }
          ],
          correctOptionId: "c",
          explanation: "RTO is the maximum tolerable length of time that a system can be offline after a disaster. An RTO of 4 hours means the system must be back online within 4 hours."
        },
        {
          id: "q4",
          question: "What is a failover in the context of high availability?",
          options: [
            { id: "a", label: "Scaling out to more instances during peak traffic" },
            { id: "b", label: "Automatically switching to a backup system when the primary fails" },
            { id: "c", label: "Distributing traffic evenly across servers" },
            { id: "d", label: "Rolling back a bad deployment" }
          ],
          correctOptionId: "b",
          explanation: "Failover is the process of automatically switching workloads to a standby system when the primary system fails, ensuring continuity of service with minimal interruption."
        }
      ]
    }
  }
];
