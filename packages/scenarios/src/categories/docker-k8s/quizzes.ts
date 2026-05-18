import type { ScenarioCard } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const dockerK8sQuizScenarios: ScenarioCard[] = [
  {
    id: "docker-fundamentals-quiz",
    title: "Docker Fundamentals",
    description: "Understand images, containers, Dockerfiles, and registries before working with containerized workloads.",
    xpReward: 90,
    category: "docker-k8s",
    modality: "quiz",
    objectives: [
      { id: "q1", label: "Recognize an image as the immutable packaging blueprint" },
      { id: "q2", label: "Recognize a container as the running instance of that blueprint" },
      { id: "q3", label: "Recognize the Dockerfile as the build recipe for the image" },
      { id: "q4", label: "Recognize the registry as the distribution system for images" }
    ],
    hints: [
      { id: "docker-fundamentals-quiz-hint-1", text: "Keep the build-to-run chain straight: recipe creates image, image becomes running container, registry stores images for teams and pipelines." }
    ],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "b",
      "q2": ctx.quizAnswers?.["q2"] === "a",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "A new backend engineer on your team keeps mixing up images, containers, Dockerfiles, and registries in release conversations. That turns even basic deployment discussions into a mess.",
      role: "You're the onboarding engineer checking whether they understand the core Docker vocabulary before they touch the delivery pipeline.",
      constraint: "This is not a trivia test. The learner needs a working mental model of how an application goes from build recipe to something that actually runs.",
      question: "Can you distinguish the four Docker primitives that matter most when packaging and shipping an application?"
    },
    activation: {
      prior_knowledge: "You should already know that modern applications are packaged before deployment and that the thing you build is not always the same as the thing you run.",
      mental_model: "Think of the Dockerfile as the recipe card, the image as the prepared meal in a sealed container, the registry as the warehouse shelf, and the running container as the plated serving in front of a customer.",
      misconception_warning: "Common mistake: using 'image' and 'container' interchangeably. One is the packaged artifact; the other is the live running instance created from it."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference chain: Dockerfile instructions build an image, the image is pushed to a registry, and a runtime environment pulls that image to start a container. Keep that flow in mind while answering.",
      caption: "Use the build-and-run pipeline, not word association, to choose the answers."
    },
    integration: {
      summary: "You confirmed the core Docker packaging vocabulary that every container conversation depends on: recipe, artifact, distribution point, and running instance.",
      real_world: "CI pipelines, image promotion workflows, and incident debugging all assume this mental model. Teams move faster when everyone can describe the build artifact lifecycle precisely.",
      tradeoff: "The terminology feels simple once memorized, but getting it wrong causes practical mistakes in build pipelines, rollout plans, and troubleshooting.",
      next_step: "Put that vocabulary into a system context by moving into Dockerized Service Rollout.",
      connects_to: ["dockerized-service-rollout"]
    },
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
      { id: "q1", label: "Recognize the pod as the smallest runnable application unit" },
      { id: "q2", label: "Recognize the deployment as the controller for desired pod state" },
      { id: "q3", label: "Recognize the service as the stable network endpoint to pods" },
      { id: "q4", label: "Recognize ingress as the HTTP/HTTPS entry layer into cluster services" }
    ],
    hints: [
      { id: "kubernetes-concepts-quiz-hint-1", text: "Think in layers: Pod runs the app, Deployment manages replicas, Service gives stable reachability, and Ingress handles external web traffic into the cluster." }
    ],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "q1": ctx.quizAnswers?.["q1"] === "a",
      "q2": ctx.quizAnswers?.["q2"] === "b",
      "q3": ctx.quizAnswers?.["q3"] === "c",
      "q4": ctx.quizAnswers?.["q4"] === "d"
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "A product team wants to move from 'some containers on some nodes' to a real Kubernetes deployment, but they are still using Pod, Deployment, Service, and Ingress like they all mean the same thing.",
      role: "You're the platform engineer making sure the conceptual map is solid before anyone starts shipping manifests.",
      constraint: "This is a concept check, not a full cluster design exercise. The learner needs to understand each object's role in the request path and control plane.",
      question: "Can you separate the four Kubernetes objects that show up in nearly every application deployment?"
    },
    activation: {
      prior_knowledge: "You should know that container orchestration needs both runtime objects and traffic-routing objects. You do not need to know advanced controllers or CRDs yet.",
      mental_model: "Think of a small restaurant: Pod is the individual cook station doing the work, Deployment is the manager deciding how many stations should exist, Service is the front counter that always has the same address, and Ingress is the storefront entrance where customers arrive.",
      misconception_warning: "Common mistake: assuming Service and Ingress are interchangeable because both touch traffic. One stabilizes service discovery inside the cluster; the other manages incoming HTTP/HTTPS routes from outside."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference path: external users hit Ingress, Ingress routes to a Service, the Service forwards to matching Pods, and a Deployment keeps the desired number of those Pods running. Use that path to anchor each answer.",
      caption: "Map each object to its place in the application lifecycle or traffic flow."
    },
    integration: {
      summary: "You reinforced the four Kubernetes abstractions that anchor most day-one cluster reasoning: running unit, replica controller, service endpoint, and external traffic entry.",
      real_world: "Every cluster onboarding, manifest review, and incident bridge leans on these distinctions. Teams that confuse them usually build brittle deployments and harder-to-debug traffic paths.",
      tradeoff: "These abstractions simplify operating containerized apps, but they add a vocabulary layer that takes practice. Once the roles are clear, the rest of the Kubernetes model gets easier to learn.",
      next_step: "Move from concepts to classification with Classify Kubernetes Components, then into tuning with Configure Kubernetes Resources.",
      connects_to: ["classify-k8s-components"]
    },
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
  }
];
