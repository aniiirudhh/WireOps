# WireOps — Scenario Content Blueprint

## The Problem With Your Current Scenarios

Your scenarios only do one thing: **Application** (connect node A to node B). That's step 4 of 5 in how people actually learn. You're skipping the setup that makes the activity meaningful and the follow-through that makes it stick.

This is why it feels like "nothing happens" — the user connects nodes but has no idea why they're doing it, what would break if they did it wrong, or how this maps to a real system they'll encounter at work.

---

## Modality Decision Rules

Before writing any scenario, determine the modality. **Do not default to canvas.** The modality is dictated by what type of thinking the scenario tests.

### Canvas → "How do these components connect and why?"
**Thinking type:** Spatial / architectural reasoning
**The user is:** Designing a system from pieces — placing nodes, wiring connections, understanding topology.
**Use when:** The learning objective is about how components relate to each other structurally.
**Examples:** VPC design, 3-tier architecture, K8s pod-to-service wiring, CI/CD pipeline topology, microservice communication patterns, network segmentation.

### Slider → "What's the right balance between competing constraints?"
**Thinking type:** Tradeoff / optimization reasoning
**The user is:** Tuning parameters where there's no single right answer — only a range that satisfies constraints.
**Use when:** The learning objective involves understanding that changing one value affects others, and the skill is finding the sweet spot.
**Examples:** Auto-scaling parameters (min/max instances, thresholds, cooldown), cache TTL vs data freshness, replica count vs cost, CPU/memory resource limits, batch size vs latency, retention period vs storage cost.

### Drag-and-Drop → "Which category does this belong to?"
**Thinking type:** Classification / judgment reasoning
**The user is:** Making decisions about existing things — sorting, categorizing, evaluating, prioritizing.
**Use when:** The learning objective is about recognizing patterns, applying criteria, or making judgment calls on pre-existing items.
**Examples:** Right-sized vs over-provisioned resources, which deployment strategy fits which scenario, classify security incidents by severity, sort K8s workloads into correct resource tiers, match CI/CD tools to use cases.

### Quiz → "Do you understand the concept?"
**Thinking type:** Recall / comprehension
**The user is:** Proving they understand a concept, can distinguish between similar things, or can predict what happens in a given situation.
**Use when:** The learning objective is conceptual understanding that doesn't require building, tuning, or classifying.
**Examples:** What happens when an AZ fails, what's the difference between blue-green and canary, when would you use a NAT gateway vs a VPC endpoint, what does a liveness probe check.

### The Decision Question

For every new scenario, ask: **"Is the user building, tuning, classifying, or answering?"**

| Answer | Modality |
|--------|----------|
| Building a system from components | Canvas |
| Tuning values to balance tradeoffs | Slider |
| Classifying/sorting/judging existing items | Drag-and-Drop |
| Proving conceptual understanding | Quiz |

**This is mandatory.** Claude Code must not choose the modality — the scenario author (you, or this blueprint) specifies it. When writing scenarios for a new domain, ensure a mix: aim for ~3 canvas, ~2 slider, ~2 dnd, ~1 quiz per 8-scenario domain. Exact split depends on the domain, but no domain should be 100% canvas.

---

## The Framework: Merrill's First Principles of Instruction

Based on M. David Merrill's research (2002, 2007) — a meta-analysis of what works across instructional design theories. Students using this framework showed significantly greater learning outcomes and were 9x more likely to report subject matter mastery.

Every WireOps scenario must hit all 5 principles:

### 1. PROBLEM (The "Why Am I Here?")
> *Learning is promoted when learners are engaged in solving real-world problems.*

**What it means for WireOps:** Every scenario opens with a realistic situation, not an abstract exercise. The user isn't "building a 3-tier architecture" — they're "your startup just got featured on HackerNews and your single-server setup is falling over."

**ScenarioCard field:** `briefing`
```typescript
briefing: {
  situation: "Your team's monolith API runs on a single EC2 instance. Yesterday's traffic spike caused 23 minutes of downtime. The CTO wants a fix by Friday.",
  role: "You're the platform engineer tasked with redesigning for high availability.",
  constraint: "Budget: $800/month AWS spend. Must maintain <200ms p99 latency.",
  question: "How would you architect this to survive an AZ failure?"
}
```

**Why this works:** The user now has stakes, a role, and constraints. The same nodes-and-edges exercise becomes a design decision with tradeoffs.

---

### 2. ACTIVATION (The "What Do You Already Know?")
> *Learning is promoted when existing knowledge is activated as a foundation for new knowledge.*

**What it means for WireOps:** Before the user starts building, surface what they should already understand. This is a 2-3 sentence primer, not a textbook — just enough to scaffold.

**ScenarioCard field:** `activation`
```typescript
activation: {
  prior_knowledge: "You should already understand: what an EC2 instance is, what a load balancer does, and why databases are a single point of failure.",
  mental_model: "Think of AZs as separate buildings in the same city — they share a metro network but have independent power and cooling.",
  misconception_warning: "Common mistake: thinking Multi-AZ RDS gives you read scaling. It doesn't — it's a failover replica, not a read replica."
}
```

**Why this works:** Corrects the #1 misconception before the user hits it. The mental model (AZs as buildings) gives them a frame to reason with.

---

### 3. DEMONSTRATION (The "Show Me")
> *Learning is promoted when new knowledge is demonstrated rather than merely told.*

**What it means for WireOps:** Show a reference architecture or worked example BEFORE the user builds. This isn't cheating — it's how learning works. The user sees the target pattern, then reconstructs it with understanding.

**Implementation per modality:**

- **Canvas scenarios:** Show a "before" state (the broken single-server setup) alongside the task. The user sees what they're fixing, not just a blank canvas.
- **Slider scenarios:** Show a graph of what happens at extreme values before the user starts tuning. "Here's what happens when you set min-instances to 1 during a traffic spike."
- **DnD scenarios:** Show one correctly classified item as an example. "We've placed this one for you — an m5.4xlarge running a 5-min daily cron job is over-provisioned because..."
- **Quiz scenarios:** Provide a short reference paragraph or diagram the user can consult. The quiz tests comprehension of the material, not memorization.

**ScenarioCard field:** `demonstration`
```typescript
demonstration: {
  type: 'before_state' | 'worked_example' | 'reference_diagram' | 'extreme_case',
  content: "// varies by type — could be a partial node layout, a diagram URL, or text",
  caption: "This is the current setup. The single EC2 instance in us-east-1a is the bottleneck."
}
```

---

### 4. APPLICATION (The "Let Me Try" — THE INTERACTION)
> *Learning is promoted when learners apply new knowledge to solve problems.*

This is the interactive part — the modality you chose using the decision rules above. Canvas (wire nodes), Slider (tune parameters), DnD (classify items), Quiz (answer questions).

**The key addition: guided hints, not just objectives.**

Current: `objectives: ["Connect LB to app servers", "Place RDS in private subnet"]`

Better:
```typescript
objectives: [
  {
    id: "lb-to-app",
    label: "Route traffic through the load balancer to both app servers",
    hint: "The ALB needs to health-check both targets. If one AZ goes down, the ALB routes 100% to the surviving instance.",
    difficulty_hint: "Think about which nodes need to be in public subnets vs. private."
  }
]
```

**Hints are NOT answers.** They're nudges that teach reasoning, not solutions.

---

### 5. INTEGRATION (The "So What?" — THE DEBRIEF)
> *Learning is promoted when new knowledge is integrated into the learner's world.*

After the user passes validation, explain what they just learned and why it matters.

**ScenarioCard field:** `integration`
```typescript
integration: {
  summary: "You just built a Multi-AZ architecture that can survive a full AZ failure with <30s failover. This is the standard pattern for any production workload on AWS.",
  real_world: "Netflix, Airbnb, and Stripe all use this pattern. AWS's Well-Architected Framework lists it as a baseline for the Reliability pillar.",
  tradeoff: "You traded ~2x cost (two instances instead of one) for 99.99% availability. For most production workloads, this tradeoff is obvious. For dev/staging, it's waste.",
  next_step: "Now that you can handle AZ failure, the next challenge is handling regional failure — that's what multi-region architectures solve.",
  connects_to: ["auto-scaling-tradeoffs", "vpc-architecture"]  // scenario IDs
}
```

**Why this works:** The user now knows what pattern they learned, where it's used in the real world, what tradeoff they made, and what to learn next. This is the moment learning actually sticks.

---

## The Reusable Type Addition

Add these to `ScenarioCard` in `types.ts`:

```typescript
interface ScenarioBriefing {
  situation: string      // What happened / what's the context
  role: string           // Who is the user in this scenario
  constraint: string     // Budget, latency, compliance, team size — real limits
  question: string       // The design question they're answering
}

interface ScenarioActivation {
  prior_knowledge: string       // What they should already know
  mental_model: string          // An analogy or frame for reasoning
  misconception_warning?: string // The common mistake to avoid
}

interface ScenarioDemonstration {
  type: 'before_state' | 'worked_example' | 'reference_diagram' | 'extreme_case'
  content: string               // The actual demo content
  caption: string               // What to notice about it
}

interface ScenarioIntegration {
  summary: string               // What pattern they just learned
  real_world: string            // Where this pattern is used (companies, frameworks)
  tradeoff: string              // What they gained and what it cost
  next_step: string             // What to learn next
  connects_to?: string[]        // Scenario IDs for progression
}

// Add to ScenarioCard:
interface ScenarioCard {
  // ...existing fields
  briefing: ScenarioBriefing
  activation: ScenarioActivation
  demonstration?: ScenarioDemonstration  // Optional — some scenarios work without
  integration: ScenarioIntegration
}
```

---

## How To Write Content For Any Scenario (The Reusable Process)

For each scenario in any domain, answer these 7 questions in order:

1. **Is the user building, tuning, classifying, or answering?** → picks the modality (canvas/slider/dnd/quiz)
2. **What real situation would require this knowledge?** → becomes `briefing.situation`
3. **What should the user already know?** → becomes `activation.prior_knowledge`
4. **What's the most common mistake?** → becomes `activation.misconception_warning`
5. **What does the user see BEFORE they start?** → becomes `demonstration`
6. **What hints help them reason, not just guess?** → becomes `objectives[].hint`
7. **What pattern did they just learn, and where is it used?** → becomes `integration`

This process works for Cloud, Docker/K8s, CI/CD, Security, MLOps — any domain. The content changes, the structure doesn't.

---

## Modality Mix Per Domain

When planning a new 8-scenario domain, assign modalities BEFORE writing any content. Use this template:

```
Domain: [name]
Beginner (3 scenarios):
  - [topic] → Canvas (building foundational architecture)
  - [topic] → Quiz (proving conceptual understanding)
  - [topic] → DnD (classifying basics)

Intermediate (3 scenarios):
  - [topic] → Canvas (more complex architecture)
  - [topic] → Slider (tuning tradeoffs)
  - [topic] → DnD (harder classification)

Advanced (2 scenarios):
  - [topic] → Canvas (full system design)
  - [topic] → Slider (multi-constraint optimization)
```

Adjust per domain — some domains naturally lean toward one modality. But never go 100% on any single modality.

### Example: Docker/K8s Domain Plan

```
Domain: Docker & K8s
Beginner:
  1. Container basics (Dockerfile → Image → Container) → Quiz
  2. Single-service deployment (Pod + Service + Deployment) → Canvas
  3. Docker networking modes (bridge/host/none classification) → DnD

Intermediate:
  4. Multi-service app (3 microservices + ingress + config) → Canvas
  5. Resource limits & requests (CPU/mem tuning) → Slider
  6. Workload type matching (Deployment vs StatefulSet vs DaemonSet vs Job) → DnD

Advanced:
  7. Full cluster design (namespaces, RBAC, network policies, ingress) → Canvas
  8. HPA tuning (scaling thresholds, stabilization window, cooldown) → Slider
```

### Example: CI/CD Domain Plan

```
Domain: CI/CD
Beginner:
  1. Basic pipeline stages (source → build → test → deploy) → Canvas
  2. CI vs CD vs CD concepts → Quiz
  3. Classify pipeline failures (config error vs flaky test vs infra vs code) → DnD

Intermediate:
  4. Multi-environment pipeline (dev → staging → prod with gates) → Canvas
  5. Build optimization (parallelism, caching, artifact size tradeoffs) → Slider
  6. Deployment strategy matching (blue-green vs canary vs rolling vs recreate) → DnD

Advanced:
  7. GitOps pipeline (repo structure, sync agents, drift detection) → Canvas
  8. Release risk tuning (canary %, bake time, rollback threshold) → Slider
```

### Example: Security Domain Plan

```
Domain: Security
Beginner:
  1. TLS termination (where certs live, what encrypts what) → Canvas
  2. Security concepts (authn vs authz, encryption at rest vs transit) → Quiz
  3. Classify vulnerabilities (critical vs high vs medium vs low) → DnD

Intermediate:
  4. Zero-trust network (identity-verified path through mesh) → Canvas
  5. WAF rule tuning (sensitivity vs false positive rate) → Slider
  6. IAM policy matching (which policy for which role/service) → DnD

Advanced:
  7. Secrets management architecture (vault, rotation, injection) → Canvas
  8. Incident response prioritization (blast radius vs severity vs exploitability) → Slider
```

---

## Example: Full Scenario Using All Principles

**Scenario: "K8s Resource Limits" (Slider modality)**

**Modality decision:** The user is tuning CPU/memory requests and limits to balance cost, performance, and stability. That's tradeoff thinking → Slider.

**Briefing:**
```
situation: "Your payments microservice keeps getting OOMKilled in production.
The team set memory limits to 128Mi months ago and never revisited them.
Meanwhile, the service now handles 3x the traffic with a larger in-memory cache."
role: "You're the SRE responsible for resource right-sizing across the platform."
constraint: "Node capacity: 4 vCPU, 16Gi RAM shared across 8 pods.
The payments pod can't starve other services."
question: "What CPU/memory requests and limits balance stability,
performance, and fair resource sharing?"
```

**Activation:**
```
prior_knowledge: "You should know: what a container is, that K8s schedules
pods onto nodes, and that pods can be evicted."
mental_model: "Requests are your reservation at a restaurant — guaranteed
even when it's full. Limits are the bouncer — you get cut off if you
try to take more."
misconception_warning: "Common mistake: setting requests = limits. This
eliminates burst capacity. Your pod can never use idle resources on the
node, even temporarily."
```

**Demonstration:**
```
type: 'extreme_case'
content: "At 128Mi limit: OOMKilled 12 times/day. At 2Gi limit: stable
but hogs 50% of node memory, starving neighbors. Watch the graph."
caption: "Neither extreme works. The skill is finding the range where
the pod is stable AND a fair neighbor."
```

**Application (Slider):**
```
Sliders: memory_request (64Mi–2Gi), memory_limit (128Mi–4Gi),
         cpu_request (50m–2000m), cpu_limit (100m–4000m)
Live metrics: OOMKill rate, p99 latency, node utilization %,
              neighbor pod eviction risk
Success: OOMKill = 0, latency < 100ms, node util < 80%,
         no neighbor evictions
Objectives with hints:
  - "Set memory request high enough to avoid scheduling on a full node"
    hint: "If request is too low, K8s may schedule the pod on a node
    that can't actually support it under load."
  - "Set memory limit with headroom for traffic spikes"
    hint: "Check the OOMKill graph. The limit needs to cover peak usage,
    not just average."
```

**Integration:**
```
summary: "You just right-sized a K8s pod's resource boundaries.
Requests guarantee scheduling; limits prevent runaway consumption."
real_world: "Google's Borg paper (the precursor to K8s) established
this request/limit model. Every production K8s cluster uses it."
tradeoff: "Generous limits improve stability but reduce bin-packing
efficiency. Tight limits save resources but risk OOMKills under load.
The art is profiling actual usage and adding 20-30% headroom."
next_step: "Now that you can size one pod, the next challenge is
HPA — automatically scaling the number of pods based on load."
connects_to: ["hpa-tuning"]
```

---

## Implementation Priority

1. Add the type fields to ScenarioCard (briefing, activation, demonstration, integration)
2. Add UI components to render them:
   - BriefingPanel: shows before the canvas/slider/dnd loads (the "mission brief") — renders situation, role, constraint, question + activation content
   - DebriefPanel: shows after all objectives pass — renders integration content (summary, real_world, tradeoff, next_step)
   - Demonstration rendering varies by modality (before-state for canvas, extreme-case graph for slider, example-item for dnd, reference text for quiz)
3. Retrofit the 8 existing Cloud scenarios with this content
4. Use the same structure for every future scenario in every domain

The UI is ~2 components: a pre-scenario "brief" and a post-validation "debrief". Not a huge build.

---

## Claude Code Instructions

When building scenarios for a new domain, give Claude Code this prompt structure:

```
Read docs/CONTENT-BLUEPRINT.md.

Build the [Domain Name] domain with 8 scenarios following this plan:

Beginner:
1. [topic] → [modality] — [one-line description]
2. [topic] → [modality] — [one-line description]
3. [topic] → [modality] — [one-line description]

Intermediate:
4. [topic] → [modality] — [one-line description]
5. [topic] → [modality] — [one-line description]
6. [topic] → [modality] — [one-line description]

Advanced:
7. [topic] → [modality] — [one-line description]
8. [topic] → [modality] — [one-line description]

For each scenario, follow the 7-question process in the blueprint.
Every scenario MUST have briefing, activation, integration, and
objectives with hints. Use the folder structure:
categories/[domain]/beginner.ts, intermediate.ts, advanced.ts, index.ts.
```

**Do NOT say "build 8 scenarios" without specifying topics and modalities.** That's how you get 8 canvas scenarios with the same 3 nodes.

---

## Research References

- Merrill, M. D. (2002). First principles of instruction. Educational Technology Research and Development, 50(3), 43-59.
- Merrill, M. D. (2007). First principles of instruction: A synthesis. In R. A. Reiser & J. V. Dempsey (Eds.), Trends and issues in instructional design and technology (2nd ed., pp. 62-71).
- Freeman, S., et al. (2014). Active learning increases student performance in science, engineering, and mathematics. PNAS, 111(23), 8410-8415.
- Chi, M. T. H. (2009). Active-constructive-interactive: A conceptual framework for differentiating learning activities. Topics in Cognitive Science, 1(1), 73-105.
