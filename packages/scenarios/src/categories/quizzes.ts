import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const quizScenarios: ScenarioCard[] = [
  {
    id: "cloud-fundamentals-quiz",
    title: "Cloud Fundamentals",
    description: "Test your understanding of core AWS cloud concepts before diving into architecture scenarios.",
    xpReward: 90,
    category: "cloud",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Identify what a VPC is and its role" },
      { id: "q2", label: "Explain what EC2 stands for" },
      { id: "q3", label: "Select the right managed database service" },
      { id: "q4", label: "Describe the role of a load balancer" }
    ],
    hints: [{ id: "cloud-fundamentals-quiz-hint-1", text: "Each question has one correct answer. Read the explanation after each selection." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "b",
      "q2": ctx.quizAnswers?.["q2"] === "c",
      "q3": ctx.quizAnswers?.["q3"] === "a",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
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
      { id: "q1", label: "Identify S3 as object storage" },
      { id: "q2", label: "Identify EBS as block storage attached to instances" },
      { id: "q3", label: "Know when to use RDS over S3" },
      { id: "q4", label: "Recall S3 durability level" }
    ],
    hints: [{ id: "aws-storage-services-quiz-hint-1", text: "Think about whether your data is structured (rows/columns) or unstructured (files/objects)." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "a",
      "q2": ctx.quizAnswers?.["q2"] === "b",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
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
      { id: "q1", label: "Explain what Multi-AZ provides" },
      { id: "q2", label: "Define RPO (Recovery Point Objective)" },
      { id: "q3", label: "Define RTO (Recovery Time Objective)" },
      { id: "q4", label: "Describe what a failover is" }
    ],
    hints: [{ id: "high-availability-concepts-quiz-hint-1", text: "RPO measures data loss tolerance; RTO measures downtime tolerance." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "b",
      "q2": ctx.quizAnswers?.["q2"] === "a",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "b"
    })) as ObjectiveResolverFn,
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
  },
  {
    id: "networking-fundamentals-quiz",
    title: "Networking Fundamentals",
    description: "Learn the building blocks of cloud networking: CIDR, subnets, route tables, and NAT.",
    xpReward: 90,
    category: "networking",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Explain CIDR notation" },
      { id: "q2", label: "Define what a subnet is" },
      { id: "q3", label: "Describe what a route table does" },
      { id: "q4", label: "Explain the purpose of a NAT Gateway" }
    ],
    hints: [{ id: "networking-fundamentals-quiz-hint-1", text: "CIDR blocks define IP ranges — a smaller suffix number means more addresses." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "c",
      "q2": ctx.quizAnswers?.["q2"] === "a",
      "q3": ctx.quizAnswers?.["q3"] === "b",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "Networking Fundamentals",
      description: "Build your networking vocabulary before configuring VPC subnets and routing.",
      questions: [
        {
          id: "q1",
          question: "What does CIDR notation like 10.0.0.0/16 represent?",
          options: [
            { id: "a", label: "The hostname of a server" },
            { id: "b", label: "A DNS record type" },
            { id: "c", label: "A range of IP addresses defined by a prefix length" },
            { id: "d", label: "The maximum bandwidth of a link" }
          ],
          correctOptionId: "c",
          explanation: "CIDR (Classless Inter-Domain Routing) notation specifies an IP address range. 10.0.0.0/16 means the first 16 bits are fixed, giving 65,536 possible addresses."
        },
        {
          id: "q2",
          question: "What is a subnet within a VPC?",
          options: [
            { id: "a", label: "A subdivision of the VPC's IP range assigned to a specific Availability Zone" },
            { id: "b", label: "A firewall rule that filters traffic" },
            { id: "c", label: "A managed DNS zone" },
            { id: "d", label: "An encrypted tunnel between data centers" }
          ],
          correctOptionId: "a",
          explanation: "A subnet is a range of IP addresses within your VPC tied to a specific AZ. Resources in a subnet can be public (internet-accessible) or private (internal only)."
        },
        {
          id: "q3",
          question: "What does a route table do in a VPC?",
          options: [
            { id: "a", label: "Assigns IP addresses to new instances" },
            { id: "b", label: "Determines how network traffic is directed between subnets and destinations" },
            { id: "c", label: "Monitors inbound and outbound traffic for security threats" },
            { id: "d", label: "Stores DNS records for the VPC" }
          ],
          correctOptionId: "b",
          explanation: "A route table contains rules (routes) that determine where network traffic is directed. Each subnet must be associated with a route table, which controls routing for that subnet."
        },
        {
          id: "q4",
          question: "What is a NAT Gateway used for?",
          options: [
            { id: "a", label: "Encrypting traffic between subnets" },
            { id: "b", label: "Routing traffic between VPCs in different regions" },
            { id: "c", label: "Translating domain names to IP addresses" },
            { id: "d", label: "Allowing private subnet instances to access the internet without exposing them publicly" }
          ],
          correctOptionId: "d",
          explanation: "A NAT Gateway enables instances in a private subnet to connect to the internet (for updates, external APIs) while preventing the internet from initiating connections to those instances."
        }
      ]
    }
  },
  {
    id: "load-balancer-concepts-quiz",
    title: "Load Balancer Concepts",
    description: "Understand ALB vs NLB, health checks, and traffic distribution algorithms.",
    xpReward: 100,
    category: "networking",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Know when to use an ALB" },
      { id: "q2", label: "Know when to use an NLB" },
      { id: "q3", label: "Explain what health checks do" },
      { id: "q4", label: "Define round-robin load balancing" }
    ],
    hints: [{ id: "load-balancer-concepts-quiz-hint-1", text: "ALB works at Layer 7 (HTTP/HTTPS); NLB works at Layer 4 (TCP/UDP)." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "a",
      "q2": ctx.quizAnswers?.["q2"] === "c",
      "q3": ctx.quizAnswers?.["q3"] === "b",
      "q4": ctx.quizAnswers?.["q4"] === "a"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "Load Balancer Concepts",
      description: "Choose the right load balancer type and understand how traffic distribution works.",
      questions: [
        {
          id: "q1",
          question: "What is an ALB (Application Load Balancer) best suited for?",
          options: [
            { id: "a", label: "HTTP/HTTPS traffic with path-based or host-based routing" },
            { id: "b", label: "Ultra-low-latency TCP traffic" },
            { id: "c", label: "UDP streaming protocols" },
            { id: "d", label: "Direct IP routing between VPCs" }
          ],
          correctOptionId: "a",
          explanation: "ALB operates at Layer 7 and is ideal for web apps needing content-based routing — routing /api/* to one target group and /static/* to another, or different hosts to different services."
        },
        {
          id: "q2",
          question: "When would you choose an NLB (Network Load Balancer) over an ALB?",
          options: [
            { id: "a", label: "When you need path-based routing rules" },
            { id: "b", label: "When you need WebSocket support" },
            { id: "c", label: "When you need ultra-high performance for TCP/UDP at Layer 4" },
            { id: "d", label: "When your app requires cookie-based session stickiness" }
          ],
          correctOptionId: "c",
          explanation: "NLB operates at Layer 4 (TCP/UDP) and is designed for extreme performance — millions of requests per second with ultra-low latency. Use it for gaming, IoT, or real-time data apps."
        },
        {
          id: "q3",
          question: "What do health checks on a load balancer do?",
          options: [
            { id: "a", label: "Encrypt traffic between the load balancer and backend" },
            { id: "b", label: "Periodically verify that backend targets are healthy before sending traffic to them" },
            { id: "c", label: "Cache responses to reduce backend load" },
            { id: "d", label: "Compress HTTP responses before delivery" }
          ],
          correctOptionId: "b",
          explanation: "Health checks send periodic requests to backend targets. If a target fails checks, the load balancer stops routing traffic to it until it recovers, ensuring users are only sent to healthy instances."
        },
        {
          id: "q4",
          question: "What does round-robin load balancing mean?",
          options: [
            { id: "a", label: "Requests are distributed sequentially across all healthy targets in rotation" },
            { id: "b", label: "Traffic is directed based on the client's IP address" },
            { id: "c", label: "Each request goes to the server with the fewest active connections" },
            { id: "d", label: "Requests are intentionally delayed to smooth traffic spikes" }
          ],
          correctOptionId: "a",
          explanation: "Round-robin distributes requests sequentially across all healthy targets in rotation (server 1, then 2, then 3, then back to 1). It's simple and works well when servers have similar capacity."
        }
      ]
    }
  },
  {
    id: "docker-fundamentals-quiz",
    title: "Docker Fundamentals",
    description: "Understand images, containers, Dockerfiles, and registries before working with containerized workloads.",
    xpReward: 90,
    category: "docker-k8s",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Define a Docker image" },
      { id: "q2", label: "Define a Docker container" },
      { id: "q3", label: "Explain what a Dockerfile is" },
      { id: "q4", label: "Describe what a container registry does" }
    ],
    hints: [{ id: "docker-fundamentals-quiz-hint-1", text: "An image is a blueprint; a container is a running instance of that blueprint." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "b",
      "q2": ctx.quizAnswers?.["q2"] === "a",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "Docker Fundamentals",
      description: "Learn the core Docker vocabulary you need before deploying containerized applications.",
      questions: [
        {
          id: "q1",
          question: "What is a Docker image?",
          options: [
            { id: "a", label: "A running process with its own filesystem and network" },
            { id: "b", label: "A read-only template containing the application code, runtime, and dependencies" },
            { id: "c", label: "A configuration file that defines build steps" },
            { id: "d", label: "A remote storage location for containers" }
          ],
          correctOptionId: "b",
          explanation: "A Docker image is a lightweight, immutable snapshot that includes everything needed to run an application: code, runtime, system libraries, and settings. Images are the blueprint for containers."
        },
        {
          id: "q2",
          question: "What is a Docker container?",
          options: [
            { id: "a", label: "A running, isolated instance created from a Docker image" },
            { id: "b", label: "A compressed archive of application source code" },
            { id: "c", label: "A virtual machine with its own OS kernel" },
            { id: "d", label: "A network namespace shared by multiple images" }
          ],
          correctOptionId: "a",
          explanation: "A container is a running instance of a Docker image. It's an isolated process with its own filesystem (from the image), network, and process space — lightweight compared to a VM."
        },
        {
          id: "q3",
          question: "What is a Dockerfile?",
          options: [
            { id: "a", label: "A log file generated when a container runs" },
            { id: "b", label: "A running container's environment snapshot" },
            { id: "c", label: "A text file with instructions to build a Docker image layer by layer" },
            { id: "d", label: "A registry configuration for storing images" }
          ],
          correctOptionId: "c",
          explanation: "A Dockerfile is a script of instructions (FROM, RUN, COPY, CMD…) that Docker uses to build an image layer by layer. It codifies exactly how your app environment is constructed."
        },
        {
          id: "q4",
          question: "What is a container registry?",
          options: [
            { id: "a", label: "A tool for monitoring container resource usage" },
            { id: "b", label: "A service that orchestrates containers across a cluster" },
            { id: "c", label: "A process manager that restarts failed containers" },
            { id: "d", label: "A storage service for Docker images that teams can push to and pull from" }
          ],
          correctOptionId: "d",
          explanation: "A container registry (like Docker Hub, Amazon ECR, or Google Artifact Registry) is where teams store and distribute Docker images. CI/CD pipelines push images here; servers pull them to run containers."
        }
      ]
    }
  },
  {
    id: "kubernetes-concepts-quiz",
    title: "Kubernetes Concepts",
    description: "Learn the core Kubernetes objects — Pod, Deployment, Service, and Ingress — and what role each plays.",
    xpReward: 110,
    category: "docker-k8s",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Define what a Pod is" },
      { id: "q2", label: "Explain what a Deployment manages" },
      { id: "q3", label: "Describe what a Service does" },
      { id: "q4", label: "Explain what an Ingress handles" }
    ],
    hints: [{ id: "kubernetes-concepts-quiz-hint-1", text: "Pods are the smallest unit; Deployments ensure the desired number of pod replicas are running." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "a",
      "q2": ctx.quizAnswers?.["q2"] === "b",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "Kubernetes Concepts",
      description: "Understand the four core Kubernetes objects before designing cluster architectures.",
      questions: [
        {
          id: "q1",
          question: "What is a Kubernetes Pod?",
          options: [
            { id: "a", label: "The smallest deployable unit — one or more containers sharing network and storage" },
            { id: "b", label: "A node in the cluster that runs workloads" },
            { id: "c", label: "A load balancer for routing traffic to containers" },
            { id: "d", label: "A configuration object for secrets and environment variables" }
          ],
          correctOptionId: "a",
          explanation: "A Pod is the smallest deployable unit in Kubernetes. It wraps one or more containers that share the same IP address, port space, and storage volumes, typically representing one instance of a process."
        },
        {
          id: "q2",
          question: "What does a Kubernetes Deployment manage?",
          options: [
            { id: "a", label: "Persistent storage volumes for stateful apps" },
            { id: "b", label: "The desired state of a set of Pod replicas, with rolling updates and rollback" },
            { id: "c", label: "External traffic routing to cluster services" },
            { id: "d", label: "TLS certificate provisioning" }
          ],
          correctOptionId: "b",
          explanation: "A Deployment declares the desired state (e.g., 3 replicas of an image). Kubernetes continuously reconciles actual state toward desired state, enabling rolling updates, scaling, and rollback."
        },
        {
          id: "q3",
          question: "What does a Kubernetes Service do?",
          options: [
            { id: "a", label: "Schedules Pods onto worker nodes" },
            { id: "b", label: "Stores application configuration as key-value pairs" },
            { id: "c", label: "Provides a stable network endpoint and load balances traffic to a set of Pods" },
            { id: "d", label: "Manages SSL/TLS certificates for workloads" }
          ],
          correctOptionId: "c",
          explanation: "Pods are ephemeral and their IPs change. A Service gives a stable virtual IP and DNS name, automatically routing traffic to healthy Pods matching a label selector."
        },
        {
          id: "q4",
          question: "What does a Kubernetes Ingress handle?",
          options: [
            { id: "a", label: "Container image caching inside the cluster" },
            { id: "b", label: "Persistent volume provisioning for databases" },
            { id: "c", label: "Cluster-level autoscaling based on CPU metrics" },
            { id: "d", label: "External HTTP/HTTPS access to services, including TLS termination and path routing" }
          ],
          correctOptionId: "d",
          explanation: "An Ingress is an API object that manages external HTTP/HTTPS access to services in the cluster. It enables host-based and path-based routing, TLS termination, and acts as a cluster-level L7 load balancer."
        }
      ]
    }
  },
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
  },
  {
    id: "cicd-fundamentals-quiz",
    title: "CI/CD Fundamentals",
    description: "Learn the stages of a CI/CD pipeline and understand different deployment strategies.",
    xpReward: 100,
    category: "cicd",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Define Continuous Integration" },
      { id: "q2", label: "Explain blue-green deployment" },
      { id: "q3", label: "Describe a canary release" },
      { id: "q4", label: "Define a rolling deployment" }
    ],
    hints: [{ id: "cicd-fundamentals-quiz-hint-1", text: "Blue-green swaps all traffic at once; canary sends a small percentage first; rolling replaces instances gradually." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "b",
      "q2": ctx.quizAnswers?.["q2"] === "a",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "CI/CD Fundamentals",
      description: "Understand CI/CD pipeline stages and deployment strategies before building pipelines.",
      questions: [
        {
          id: "q1",
          question: "What is Continuous Integration (CI)?",
          options: [
            { id: "a", label: "Automatically deploying every change to production" },
            { id: "b", label: "Frequently merging code changes into a shared branch, with automated builds and tests on each merge" },
            { id: "c", label: "Monitoring production applications for errors" },
            { id: "d", label: "Managing infrastructure as code" }
          ],
          correctOptionId: "b",
          explanation: "CI is the practice of developers frequently integrating code into a shared repository. Each integration triggers an automated build and test suite, catching integration bugs early before they compound."
        },
        {
          id: "q2",
          question: "What is a blue-green deployment?",
          options: [
            { id: "a", label: "Running two identical environments (blue=current, green=new) and switching all traffic to green at once" },
            { id: "b", label: "Gradually replacing old instances with new ones one at a time" },
            { id: "c", label: "Sending 5% of traffic to the new version to test it before full rollout" },
            { id: "d", label: "Deploying to different geographic regions simultaneously" }
          ],
          correctOptionId: "a",
          explanation: "Blue-green keeps two identical production environments. The blue env runs current production; the green env gets the new version. Traffic is switched instantly to green, with blue ready for instant rollback."
        },
        {
          id: "q3",
          question: "What is a canary release?",
          options: [
            { id: "a", label: "Deploying to all instances simultaneously" },
            { id: "b", label: "Rolling back a bad deployment automatically" },
            { id: "c", label: "Gradually routing a small percentage of traffic to the new version to validate it before full rollout" },
            { id: "d", label: "Running tests in a staging environment before production" }
          ],
          correctOptionId: "c",
          explanation: "A canary release sends a small fraction of traffic (e.g., 5%) to the new version. By observing metrics on the canary, you can detect issues early and either proceed to full rollout or roll back with minimal impact."
        },
        {
          id: "q4",
          question: "What is a rolling deployment?",
          options: [
            { id: "a", label: "Maintaining two parallel production environments and switching traffic instantly" },
            { id: "b", label: "Running old and new versions side by side permanently" },
            { id: "c", label: "Sending 1% of traffic to a new version and gradually increasing it" },
            { id: "d", label: "Incrementally replacing old instances with new ones in batches until all are updated" }
          ],
          correctOptionId: "d",
          explanation: "A rolling deployment gradually replaces running instances of the old version with the new version in batches. At any point during the rollout, some instances run old code and some run new code."
        }
      ]
    }
  },
  {
    id: "ml-lifecycle-quiz",
    title: "ML Lifecycle",
    description: "Understand training vs inference, overfitting, and model drift before building ML pipelines.",
    xpReward: 110,
    category: "mlops",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Define model training" },
      { id: "q2", label: "Define model inference" },
      { id: "q3", label: "Explain overfitting" },
      { id: "q4", label: "Describe model drift" }
    ],
    hints: [{ id: "ml-lifecycle-quiz-hint-1", text: "Training learns patterns from data; inference applies those patterns to new, unseen data." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "a",
      "q2": ctx.quizAnswers?.["q2"] === "b",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "ML Lifecycle",
      description: "Learn the core stages of the machine learning lifecycle before designing MLOps pipelines.",
      questions: [
        {
          id: "q1",
          question: "What is model training?",
          options: [
            { id: "a", label: "The process of using labeled data to teach a model to recognize patterns" },
            { id: "b", label: "Running a trained model on new data to generate predictions" },
            { id: "c", label: "Monitoring a deployed model for performance degradation" },
            { id: "d", label: "Storing model weights in a feature store" }
          ],
          correctOptionId: "a",
          explanation: "Model training is the process of feeding labeled data to an algorithm, which adjusts its internal parameters (weights) to minimize prediction error. The result is a model that has learned patterns in the data."
        },
        {
          id: "q2",
          question: "What is model inference?",
          options: [
            { id: "a", label: "Evaluating model quality using a held-out test set" },
            { id: "b", label: "Using a trained model to generate predictions on new, unseen data" },
            { id: "c", label: "Retraining a model with new data to prevent drift" },
            { id: "d", label: "Selecting the best model architecture through experimentation" }
          ],
          correctOptionId: "b",
          explanation: "Inference is when a trained model is applied to new data to make predictions or decisions. In production, this happens in real time (online inference) or in batches (batch inference)."
        },
        {
          id: "q3",
          question: "What is overfitting in a machine learning model?",
          options: [
            { id: "a", label: "Training a model on too little data" },
            { id: "b", label: "Using too few features in the model" },
            { id: "c", label: "When a model learns training data too well, including noise, causing poor performance on new data" },
            { id: "d", label: "When a model is deployed before it achieves sufficient accuracy" }
          ],
          correctOptionId: "c",
          explanation: "Overfitting occurs when a model memorizes training examples (including noise) rather than learning generalizable patterns. It performs very well on training data but poorly on new, unseen data."
        },
        {
          id: "q4",
          question: "What is model drift?",
          options: [
            { id: "a", label: "A model that crashes in production due to infrastructure issues" },
            { id: "b", label: "A version mismatch between training and serving environments" },
            { id: "c", label: "When a model is trained on biased data" },
            { id: "d", label: "Gradual degradation in model performance as real-world data distribution changes over time" }
          ],
          correctOptionId: "d",
          explanation: "Model drift occurs when the statistical properties of the input data change over time, causing the model's predictions to become less accurate. Regular retraining or monitoring is needed to detect and address drift."
        }
      ]
    }
  },
  {
    id: "observability-concepts-quiz",
    title: "Observability Concepts",
    description: "Understand metrics, logs, traces, and the difference between SLOs and SLAs.",
    xpReward: 100,
    category: "platform-engineering",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Define metrics" },
      { id: "q2", label: "Define logs" },
      { id: "q3", label: "Define traces" },
      { id: "q4", label: "Distinguish SLO from SLA" }
    ],
    hints: [{ id: "observability-concepts-quiz-hint-1", text: "The three pillars of observability are metrics, logs, and traces." }],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "b",
      "q2": ctx.quizAnswers?.["q2"] === "a",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "b"
    })) as ObjectiveResolverFn,
    scene: {
      modality: "quiz",
      title: "Observability Concepts",
      description: "Build your observability vocabulary before designing monitoring stacks and SLO frameworks.",
      questions: [
        {
          id: "q1",
          question: "What are metrics in the context of observability?",
          options: [
            { id: "a", label: "Timestamped text records of individual events in a system" },
            { id: "b", label: "Numeric measurements collected over time (e.g., CPU usage, request rate, error rate)" },
            { id: "c", label: "Detailed records of request paths through distributed systems" },
            { id: "d", label: "Alerts triggered when thresholds are exceeded" }
          ],
          correctOptionId: "b",
          explanation: "Metrics are numeric time-series data representing system state at regular intervals. Examples: CPU%, memory usage, requests/second, p99 latency, error rate. They're cheap to store and excellent for dashboards and alerts."
        },
        {
          id: "q2",
          question: "What are logs in the context of observability?",
          options: [
            { id: "a", label: "Timestamped, immutable records of discrete events that happened in a system" },
            { id: "b", label: "Aggregated numeric summaries of system behavior" },
            { id: "c", label: "Distributed traces tracking requests across microservices" },
            { id: "d", label: "Dashboards showing real-time system health" }
          ],
          correctOptionId: "a",
          explanation: "Logs are timestamped text records of events — an HTTP request received, a database query executed, an error thrown. They provide rich context for debugging but are expensive to store and query at scale."
        },
        {
          id: "q3",
          question: "What are distributed traces?",
          options: [
            { id: "a", label: "Log files from multiple services merged into a single stream" },
            { id: "b", label: "CPU and memory profiles captured during request processing" },
            { id: "c", label: "Records that track a single request as it flows through multiple services, showing timing and dependencies" },
            { id: "d", label: "Network packets captured for security analysis" }
          ],
          correctOptionId: "c",
          explanation: "Distributed traces follow a single request across all the services it touches, capturing timing spans for each hop. They reveal which service added latency or caused a failure in a microservices architecture."
        },
        {
          id: "q4",
          question: "What is the difference between an SLO and an SLA?",
          options: [
            { id: "a", label: "SLO and SLA are the same thing, just different industry terms" },
            { id: "b", label: "An SLO is an internal reliability target; an SLA is a contractual commitment to customers with consequences if breached" },
            { id: "c", label: "An SLO measures uptime; an SLA measures latency" },
            { id: "d", label: "SLAs are set by engineers; SLOs are negotiated with customers" }
          ],
          correctOptionId: "b",
          explanation: "An SLO (Service Level Objective) is an internal target (e.g., 99.9% uptime). An SLA (Service Level Agreement) is a legal contract with customers — if you breach the SLA, there are financial or service consequences."
        }
      ]
    }
  }
];
