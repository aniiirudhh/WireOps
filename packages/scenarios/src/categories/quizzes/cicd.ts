import type { ScenarioCard } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const cicdQuizScenarios: ScenarioCard[] = [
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
  }
];
