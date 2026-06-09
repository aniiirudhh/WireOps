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
    briefing: {
      situation: "You opened a VPC tutorial and the second sentence said '10.0.0.0/16 with two /24 subnets behind a NAT gateway'. You nodded and understood nothing. Everything else in cloud networking is built from these four words.",
      role: "You're closing the vocabulary gap before it compounds.",
      constraint: "Four primitives: CIDR notation, subnets, route tables, NAT. Each later networking scenario assumes all four.",
      question: "Can you read '10.0.1.0/24, private subnet, default route via NAT' and know exactly what it means?"
    },
    activation: {
      prior_knowledge: "You know devices have IP addresses and networks connect them. That's enough — these four concepts are how clouds carve and steer address space.",
      mental_model: "A city plan: CIDR is the city limits (how many addresses exist), subnets are districts, route tables are the road signs at every intersection, and NAT is the city's outbound mail room — private residents can send letters out without publishing their home addresses.",
      misconception_warning: "Common mistake: reading /16 vs /24 backwards. The slash number counts *fixed* bits, so bigger suffix = smaller network. A /24 has 256 addresses; a /16 has 65,536."
    },
    demonstration: {
      type: "worked_example",
      content: "Worked example: VPC 10.0.0.0/16 (65k addresses). Subnet A: 10.0.1.0/24, public, route table sends 0.0.0.0/0 to the internet gateway. Subnet B: 10.0.2.0/24, private, route table sends 0.0.0.0/0 to the NAT gateway — instances can download patches but can't be reached from outside.",
      caption: "Read the plan: limits, districts, signs, mail room."
    },
    integration: {
      summary: "You decoded the four primitives every VPC diagram is written in.",
      real_world: "Every cloud console, Terraform file, and incident diagram speaks this vocabulary. Misreading a CIDR is a real outage class — overlapping ranges block VPC peering and force painful re-IPs.",
      tradeoff: "Address planning is boring until it isn't: generous CIDRs waste private space you might need for peering; stingy ones run out mid-growth.",
      next_step: "Wire these primitives into a real network in VPC Subnet Routing.",
      connects_to: ["vpc-subnet-routing"]
    },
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
    briefing: {
      situation: "Your team's review meeting stalled on one line of the design doc: 'put a load balancer in front'. Which kind? Someone said ALB because 'that's what we used last time'. Nobody could say why, or what the health check should probe.",
      role: "You're the one who'll answer 'which LB and why' with reasons next time.",
      constraint: "Four decisions: when ALB (Layer 7), when NLB (Layer 4), what health checks actually do, and how round-robin distributes.",
      question: "Can you choose a load balancer from requirements instead of habit?"
    },
    activation: {
      prior_knowledge: "You know a load balancer spreads traffic across targets. The depth this quiz checks: *what information* each type can see and use.",
      mental_model: "Two kinds of receptionist: the ALB reads the visitor's letter (HTTP paths, headers, cookies) and routes by content; the NLB just checks the envelope (IP/port) and forwards fast. Health checks are the receptionist calling each desk every few seconds: anyone not answering stops getting visitors.",
      misconception_warning: "Common mistake: 'NLB is just the faster one'. NLB can't route by URL path or terminate HTTP-level features — choosing by speed alone loses the Layer 7 capabilities your routing may depend on."
    },
    demonstration: {
      type: "worked_example",
      content: "Worked example: /api/* to service A and /app/* to service B → ALB (needs to read paths). Millions of raw TCP game-server connections with static source IPs → NLB. Either way, a health check probing /healthz every 10 s decides who's in rotation, and round-robin hands each new request to the next healthy target in the circle.",
      caption: "Layer decides type; health checks decide membership; algorithm decides order."
    },
    integration: {
      summary: "You can now justify LB choice by layer, explain health-check mechanics, and describe basic distribution.",
      real_world: "ALB vs NLB is an everyday AWS design decision with cost, latency, and feature consequences — and 'the LB kept routing to a dead instance' is always a health-check configuration story.",
      tradeoff: "Round-robin is fair only when requests are equal; heavy-request workloads need least-connections or load-aware algorithms. Simplicity vs accuracy, as usual.",
      next_step: "Watch health checks earn their keep in Global CDN & Edge Routing.",
      connects_to: ["global-cdn-edge-routing"]
    },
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
