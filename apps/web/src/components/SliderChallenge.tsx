import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type { SliderItem } from "@wireops/scenarios";
import type { ScenarioValidationResult } from "@wireops/core";

interface SliderChallengeProps {
  title: string;
  description: string;
  sliders: SliderItem[];
  onValuesChange: (values: Record<string, number>) => void;
  validationResult?: ScenarioValidationResult | null;
  disabled?: boolean;
}

export function SliderChallenge({
  title,
  description,
  sliders,
  onValuesChange,
  validationResult,
  disabled = false
}: SliderChallengeProps) {
  const [values, setValues] = useState<Record<string, number>>(() => {
    return Object.fromEntries(sliders.map((s) => [s.id, s.defaultValue]));
  });

  useEffect(() => {
    onValuesChange(values);
  }, [values, onValuesChange]);

  const handleSliderChange = (id: string, newValue: number) => {
    setValues((prev) => ({
      ...prev,
      [id]: newValue
    }));
  };

  const isValid = validationResult?.isValid ?? false;
  const borderColor = isValid ? "border-emerald-400/30" : "border-amber-400/30";
  const bgColor = isValid ? "bg-emerald-500/10" : "border-amber-400/30 ? bg-amber-500/10 : bg-transparent";

  return (
    <Card className={`border transition-all ${borderColor} ${bgColor}`}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {sliders.map((slider) => {
          const currentValue = values[slider.id] ?? slider.defaultValue;
          const isInRange = currentValue >= slider.targetMin && currentValue <= slider.targetMax;
          const sliderBorderColor = isInRange ? "border-emerald-400/20" : "border-amber-400/20";

          return (
            <div key={slider.id} className={`space-y-3 p-4 rounded-lg border ${sliderBorderColor}`}>
              <div className="flex items-start justify-between">
                <div>
                  <label htmlFor={`slider-${slider.id}`} className="block text-sm font-medium text-slate-200">
                    {slider.label}
                  </label>
                  <p className="text-xs text-slate-400 mt-1">{slider.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-sky-400">
                    {currentValue.toFixed(slider.step < 1 ? 2 : 0)}
                  </div>
                  <div className="text-xs text-slate-400">{slider.unit}</div>
                </div>
              </div>

              <input
                id={`slider-${slider.id}`}
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step}
                value={currentValue}
                onChange={(e) => handleSliderChange(slider.id, parseFloat(e.target.value))}
                disabled={disabled}
                aria-valuetext={`${currentValue}${slider.unit ? ` ${slider.unit}` : ""}, target ${slider.targetMin} to ${slider.targetMax}`}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-400 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              />

              <div className="flex justify-between text-xs text-slate-400">
                <span>Min: {slider.min}</span>
                <span>Target: {slider.targetMin}–{slider.targetMax}</span>
                <span>Max: {slider.max}</span>
              </div>

              {isInRange && (
                <div className="flex items-center gap-2 text-emerald-400 text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>In target range</span>
                </div>
              )}
              {!isInRange && validationResult && (
                <div className="flex items-center gap-2 text-amber-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>Adjust to {slider.targetMin}–{slider.targetMax}</span>
                </div>
              )}
            </div>
          );
        })}

        {validationResult && (
          <div className="mt-6 p-4 rounded-lg border border-sky-400/20 bg-sky-500/10">
            <p className="text-sm text-sky-200 font-medium mb-2">Validation Feedback:</p>
            <ul className="space-y-1">
              {validationResult.feedback.map((msg, idx) => (
                <li key={idx} className="text-xs text-sky-300">
                  • {msg}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
