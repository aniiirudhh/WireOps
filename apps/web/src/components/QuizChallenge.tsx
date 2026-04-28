import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle } from "lucide-react";
import type { QuizQuestion } from "@wireops/scenarios";
import type { ScenarioValidationResult } from "@wireops/core";

interface QuizChallengeProps {
  title: string;
  description: string;
  questions: QuizQuestion[];
  onAnswersChange: (answers: Record<string, string>) => void;
  validationResult?: ScenarioValidationResult | null;
  disabled?: boolean;
}

export function QuizChallenge({
  title,
  description,
  questions,
  onAnswersChange,
  validationResult,
  disabled = false
}: QuizChallengeProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length;

  const handleSelect = (questionId: string, optionId: string) => {
    if (disabled) return;
    const next = { ...answers, [questionId]: optionId };
    setAnswers(next);
    onAnswersChange(next);
  };

  const allAnswered = answeredCount === totalCount;
  const cardBorder = validationResult
    ? validationResult.isValid
      ? "border-emerald-400/40"
      : "border-amber-400/40"
    : "border-border";

  return (
    <Card className={`border transition-all ${cardBorder}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <span className="text-xs text-muted-foreground font-medium">
            {answeredCount} / {totalCount} answered
          </span>
        </div>
        <CardDescription>{description}</CardDescription>
        <div className="mt-2 h-1 w-full rounded-full bg-muted">
          <div
            className="h-1 rounded-full bg-violet-500 transition-all duration-300"
            style={{ width: `${totalCount > 0 ? (answeredCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {questions.map((question, qIndex) => {
          const selectedOption = answers[question.id];
          const isAnswered = selectedOption !== undefined;
          const isCorrect = isAnswered && selectedOption === question.correctOptionId;

          return (
            <div
              key={question.id}
              className={`rounded-xl border p-4 transition-all ${
                isAnswered
                  ? isCorrect
                    ? "border-emerald-400/30 bg-emerald-500/5"
                    : "border-amber-400/30 bg-amber-500/5"
                  : "border-border"
              }`}
            >
              <p className="text-sm font-medium text-foreground mb-3">
                <span className="text-muted-foreground mr-2">{qIndex + 1}.</span>
                {question.question}
              </p>

              <div className="grid grid-cols-2 gap-2">
                {question.options.map((option) => {
                  const isSelected = selectedOption === option.id;
                  const isCorrectOption = option.id === question.correctOptionId;
                  const showCorrect = isAnswered && isCorrectOption;
                  const showWrong = isAnswered && isSelected && !isCorrectOption;

                  let optionClass =
                    "w-full rounded-xl border px-3 py-2 text-left text-sm transition-all duration-150 ";

                  if (showCorrect) {
                    optionClass += "border-emerald-400/60 bg-emerald-500/15 text-emerald-200";
                  } else if (showWrong) {
                    optionClass += "border-amber-400/60 bg-amber-500/15 text-amber-200";
                  } else if (isSelected) {
                    optionClass += "border-sky-400/60 bg-sky-500/15 text-sky-200";
                  } else if (isAnswered || disabled) {
                    optionClass += "border-border text-muted-foreground cursor-default opacity-60";
                  } else {
                    optionClass += "border-border text-foreground hover:border-violet-400/50 hover:bg-violet-500/8 hover:text-violet-200 cursor-pointer";
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={disabled || isAnswered}
                      onClick={() => handleSelect(question.id, option.id)}
                      className={optionClass}
                    >
                      <span className="text-xs font-semibold uppercase tracking-wide mr-1.5 opacity-60">
                        {option.id}.
                      </span>
                      {option.label}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-3 flex items-start gap-2 rounded-lg p-3 text-xs ${
                    isCorrect
                      ? "bg-emerald-500/10 text-emerald-300"
                      : "bg-amber-500/10 text-amber-300"
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  )}
                  <span>{question.explanation}</span>
                </div>
              )}
            </div>
          );
        })}

        {validationResult && (
          <div className="mt-4 p-4 rounded-lg border border-violet-400/20 bg-violet-500/10">
            <p className="text-sm text-violet-200 font-medium mb-2">Validation Feedback:</p>
            <ul className="space-y-1">
              {validationResult.feedback.map((msg, idx) => (
                <li key={idx} className="text-xs text-violet-300">
                  {msg}
                </li>
              ))}
            </ul>
          </div>
        )}

        {!allAnswered && !disabled && (
          <p className="text-xs text-muted-foreground text-center">
            Answer all {totalCount} questions then click Validate to claim XP.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
