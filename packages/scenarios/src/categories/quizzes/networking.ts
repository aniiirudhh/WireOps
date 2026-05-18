import type { ScenarioCard } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const networkingQuizScenarios: ScenarioCard[] = [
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
  }
];
