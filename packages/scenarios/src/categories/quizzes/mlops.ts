import type { ScenarioCard } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const mlopsQuizScenarios: ScenarioCard[] = [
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
  }
];
