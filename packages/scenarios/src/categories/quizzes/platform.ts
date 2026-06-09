import type { ScenarioCard } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const platformQuizScenarios: ScenarioCard[] = [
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
    briefing: {
      situation: "Leadership wants 'a dashboard'. The team has metrics nobody looks at, logs nobody can search, no traces at all, and a contract that promises 99.9% to customers while the internal target is... also unknown. 'Observability' is currently a budget line, not a capability.",
      role: "You're establishing what the words mean before buying any tools.",
      constraint: "Four definitions that gate every later decision: metrics, logs, traces — and the SLO/SLA distinction that determines who gets paged versus who gets refunded.",
      question: "When something breaks at 3 AM, which of the three signals do you reach for first — and what number decides whether 3 AM was even warranted?"
    },
    activation: {
      prior_knowledge: "You've seen logs and probably a CPU graph. The framework here is what each signal is *for*: counting, narrating, and following.",
      mental_model: "Investigating an incident like a detective: metrics are the city's crime statistics (something's wrong in district 9), logs are witness statements (what each service saw), traces are following one victim's exact path through the city. SLO is your department's internal target; SLA is the promise the mayor made to the public — break it and there are payouts.",
      misconception_warning: "Common mistake: SLO = SLA. The SLO is stricter and internal (alerts fire here); the SLA is the external contract with penalties. Alerting on your SLA means you find out at the same time your customers' lawyers do."
    },
    demonstration: {
      type: "worked_example",
      content: "Worked example: checkout latency metric breaches the SLO threshold (internal 99.5% target) and pages on-call. Traces show the slow span is the payments service; its logs show connection-pool exhaustion. Fixed in 40 minutes — the 99.0% SLA was never breached, so customers never knew. That gap between SLO and SLA bought the response time.",
      caption: "Metrics detect, traces locate, logs explain — and the SLO buys you time before the SLA bites."
    },
    integration: {
      summary: "You defined the three pillars and the two-tier promise structure that turns them into operational policy.",
      real_world: "This vocabulary is the foundation of SRE practice: error budgets are derived from SLOs, and every monitoring vendor's pitch maps onto these four ideas.",
      tradeoff: "Each pillar costs storage and instrumentation effort; traces especially. Most teams start with metrics + logs and add tracing when 'which service is slow' becomes the recurring mystery.",
      next_step: "See observability earn its budget in Service Mesh Observability.",
      connects_to: ["service-mesh-observability"]
    },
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
