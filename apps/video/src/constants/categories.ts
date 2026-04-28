import { COLORS } from "./colors";

export interface Category {
  label: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { label: "Cloud Fundamentals", icon: "☁️", color: COLORS.cyan },
  { label: "Cloud Intermediate", icon: "⚡", color: COLORS.cyan },
  { label: "Cloud Advanced", icon: "🚀", color: COLORS.cyan },
  { label: "Docker & K8s", icon: "🐳", color: "#3B82F6" },
  { label: "CI/CD Pipelines", icon: "🔄", color: "#8B5CF6" },
  { label: "Platform Eng", icon: "🏗️", color: COLORS.indigo },
  { label: "Networking", icon: "🌐", color: "#06B6D4" },
  { label: "Security", icon: "🔒", color: "#EF4444" },
  { label: "MLOps", icon: "🤖", color: "#F59E0B" },
  { label: "Challenges", icon: "🎯", color: COLORS.green },
  { label: "Quizzes", icon: "📝", color: "#EC4899" },
  { label: "High Availability", icon: "♾️", color: "#14B8A6" },
  { label: "Auto Scaling", icon: "📈", color: COLORS.amber },
  { label: "Load Balancing", icon: "⚖️", color: "#A78BFA" },
  { label: "Observability", icon: "👁️", color: "#34D399" },
];
