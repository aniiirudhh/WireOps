import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { nodeConfigSchema } from "../schemas/simulationSchemas";
import type { InfraNode, RuntimeInfraNodeData } from "../types/simulation";
import {
  deriveCapacityMetrics,
  deriveDatasetMetrics,
  deriveDeploymentMetrics,
  deriveMonitoringMetrics,
  deriveTrainingMetrics
} from "../utils/nodePerformance";

export interface ConfigPanelProps {
  open: boolean;
  node: InfraNode | null;
  onClose: () => void;
  onApply: (nodeId: string, nextData: InfraNode["data"]) => void;
}

type DraftData = RuntimeInfraNodeData & {
  datasetSource?: string;
  fetchLimit?: number;
  validationRulesCount?: number;
  epochs?: number;
  batchSize?: number;
  imageSize?: number;
  trainingProgress?: number;
  accuracy?: number;
  f1Score?: number;
  confusionTotal?: number;
  successCriteriaMet?: boolean;
  targetPlatform?: string;
  replicas?: number;
  rolloutPercent?: number;
  driftScore?: number;
  feedbackItems?: number;
  autoRetrainReady?: boolean;
  throughput?: number;
  latency?: number;
  reliability?: number;
  fetchRate?: number;
  dataQuality?: number;
  trainingDuration?: number;
  expectedAccuracy?: number;
  deploymentConfidence?: number;
  scaleHeadroom?: number;
  driftRisk?: number;
  retrainBonusReady?: boolean;
};

function coerceNumber(value: number | undefined, fallback: number): number {
  return Number.isFinite(value) ? Number(value) : fallback;
}

function buildTrainingSeries(draft: DraftData) {
  const progress = coerceNumber(draft.trainingProgress, 60);
  const accuracy = coerceNumber(draft.accuracy, 0.89);
  const f1 = coerceNumber(draft.f1Score, 0.85);
  return Array.from({ length: 5 }, (_, index) => {
    const ratio = (index + 1) / 5;
    return {
      epoch: `E${index + 1}`,
      progress: Math.min(100, Math.round(progress * ratio)),
      accuracy: Number((0.58 + (accuracy - 0.58) * ratio).toFixed(2)),
      f1: Number((0.5 + (f1 - 0.5) * ratio).toFixed(2))
    };
  });
}

function buildConfusionSeries(draft: DraftData) {
  const total = Math.max(20, coerceNumber(draft.confusionTotal, 180));
  const accuracy = Math.min(0.99, Math.max(0.5, coerceNumber(draft.accuracy, 0.89)));
  const tp = Math.round(total * accuracy * 0.52);
  const tn = Math.round(total * accuracy * 0.48);
  const remainder = Math.max(0, total - tp - tn);
  const fp = Math.round(remainder * 0.45);
  const fn = Math.max(0, remainder - fp);
  return [
    { name: "TP", value: tp },
    { name: "TN", value: tn },
    { name: "FP", value: fp },
    { name: "FN", value: fn }
  ];
}

function numberInput(
  label: string,
  value: number,
  details: string,
  min: number,
  max: number,
  step: number,
  onChange: (next: number) => void
) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        <span>{details}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
        className="w-full accent-sky-400"
      />
    </label>
  );
}

export function ConfigPanel({ open, node, onClose, onApply }: ConfigPanelProps) {
  const [draft, setDraft] = useState<DraftData>({
    label: "Component",
    description: "",
    config: { cpu: 2, ram: 4, cost: 60 }
  });
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (node) {
      setDraft(node.data as DraftData);
      setError("");
    }
  }, [node]);

  const type = node?.type;
  const parsedConfig = useMemo(() => nodeConfigSchema.safeParse(draft.config), [draft.config]);
  const trainingSeries = useMemo(() => buildTrainingSeries(draft), [draft]);
  const confusionSeries = useMemo(() => buildConfusionSeries(draft), [draft]);
  const capacityMetrics = useMemo(
    () => deriveCapacityMetrics({ cpu: draft.config.cpu, ram: draft.config.ram, cost: draft.config.cost }),
    [draft.config.cpu, draft.config.ram, draft.config.cost]
  );
  const datasetMetrics =
    type === "datasetFetcher"
      ? deriveDatasetMetrics(coerceNumber(draft.fetchLimit, 1000), coerceNumber(draft.validationRulesCount, 3))
      : null;
  const trainingMetrics =
    type === "modelTrainer"
      ? deriveTrainingMetrics(
          coerceNumber(draft.epochs, 12),
          coerceNumber(draft.batchSize, 32),
          coerceNumber(draft.imageSize, 224),
          coerceNumber(draft.trainingProgress, 60)
        )
      : null;
  const deploymentMetrics =
    type === "mlopsDeployer"
      ? deriveDeploymentMetrics(coerceNumber(draft.replicas, 3), coerceNumber(draft.rolloutPercent, 50))
      : null;
  const monitorMetrics =
    type === "monitor"
      ? deriveMonitoringMetrics(
          coerceNumber(draft.driftScore, 12),
          coerceNumber(draft.feedbackItems, 24),
          draft.autoRetrainReady
        )
      : null;

  const submit = (): void => {
    if (!node) return;

    if (!parsedConfig.success) {
      setError("Please keep values within the allowed ranges.");
      return;
    }

    setError("");
    const nextData: DraftData = {
      ...draft,
      config: parsedConfig.data,
      throughput: capacityMetrics.throughput,
      latency: capacityMetrics.latency,
      reliability: capacityMetrics.reliability,
      ...(datasetMetrics
        ? { fetchRate: datasetMetrics.fetchRate, dataQuality: datasetMetrics.dataQuality }
        : {}),
      ...(trainingMetrics
        ? {
            trainingDuration: trainingMetrics.trainingDuration,
            expectedAccuracy: trainingMetrics.expectedAccuracy
          }
        : {}),
      ...(deploymentMetrics
        ? {
            deploymentConfidence: deploymentMetrics.deploymentConfidence,
            scaleHeadroom: deploymentMetrics.scaleHeadroom
          }
        : {}),
      ...(monitorMetrics
        ? {
            driftRisk: monitorMetrics.driftRisk,
            retrainBonusReady: monitorMetrics.retrainBonusReady
          }
        : {})
    };
    onApply(node.id, nextData);
  };

  const accuracy = Math.round(coerceNumber(draft.accuracy, 0.89) * 100);
  const f1 = Math.round(coerceNumber(draft.f1Score, 0.85) * 100);
  const drift = coerceNumber(draft.driftScore, 12);

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close node config panel"
            className="fixed inset-0 z-30 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Component configuration"
            initial={{ x: 360, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 360, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed right-0 top-0 z-40 h-full w-full max-w-md overflow-y-auto border-l border-border bg-popover/95 p-5 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Config Panel</p>
                <h3 className="text-lg font-semibold text-popover-foreground">{node?.data.label ?? "Component"}</h3>
              </div>
              <button
                type="button"
                className="rounded-md border border-border p-1.5 text-muted-foreground hover:bg-accent"
                onClick={onClose}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div className="rounded-xl border border-border bg-background/60 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Core Capacity</p>
                <div className="mt-4 space-y-5">
                  {numberInput("CPU", draft.config.cpu, `${draft.config.cpu} vCPU`, 1, 64, 1, (next) =>
                    setDraft((previous) => ({
                      ...previous,
                      config: { ...previous.config, cpu: next }
                    }))
                  )}
                  {numberInput("RAM", draft.config.ram, `${draft.config.ram} GB`, 1, 256, 1, (next) =>
                    setDraft((previous) => ({
                      ...previous,
                      config: { ...previous.config, ram: next }
                    }))
                  )}
                  {numberInput("Cost", draft.config.cost, `$${draft.config.cost.toFixed(0)} / mo`, 0, 5000, 10, (next) =>
                    setDraft((previous) => ({
                      ...previous,
                      config: { ...previous.config, cost: next }
                    }))
                  )}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs text-muted-foreground">
                  <div className="rounded-lg border border-border bg-background/60 px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Throughput</p>
                    <p className="mt-1 text-sm font-semibold text-sky-300">{capacityMetrics.throughput} req/s</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background/60 px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Latency</p>
                    <p className="mt-1 text-sm font-semibold text-emerald-300">{capacityMetrics.latency} ms</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background/60 px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Reliability</p>
                    <p className="mt-1 text-sm font-semibold text-amber-300">{capacityMetrics.reliability}%</p>
                  </div>
                </div>
              </div>

              {type === "datasetFetcher" ? (
                <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-cyan-200">Dataset Fetch Settings</p>
                  <div className="mt-4 space-y-4">
                    <label className="block space-y-2">
                      <span className="text-sm text-muted-foreground">Data source</span>
                      <select
                        value={draft.datasetSource ?? "Kaggle"}
                        onChange={(event) => {
                          setDraft((previous) => ({ ...previous, datasetSource: event.target.value }));
                        }}
                        className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground"
                      >
                        <option value="Kaggle">Kaggle</option>
                        <option value="Hugging Face">Hugging Face</option>
                        <option value="S3">S3</option>
                        <option value="Snowflake">Snowflake</option>
                      </select>
                    </label>
                  {numberInput("Fetch limit", coerceNumber(draft.fetchLimit, 1000), `${coerceNumber(draft.fetchLimit, 1000)} rows`, 100, 10000, 100, (next) =>
                    setDraft((previous) => ({ ...previous, fetchLimit: next }))
                  )}
                  {numberInput("Validation rules", coerceNumber(draft.validationRulesCount, 3), `${coerceNumber(draft.validationRulesCount, 3)} checks`, 1, 10, 1, (next) =>
                    setDraft((previous) => ({ ...previous, validationRulesCount: next }))
                  )}
                </div>
                {datasetMetrics ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 text-center text-xs text-muted-foreground">
                    <div className="rounded-lg border border-cyan-700/40 bg-background/60 px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Fetch rate</p>
                      <p className="mt-1 text-sm font-semibold text-cyan-300">{datasetMetrics.fetchRate} rows/sec</p>
                    </div>
                    <div className="rounded-lg border border-cyan-700/40 bg-background/60 px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Data quality</p>
                      <p className="mt-1 text-sm font-semibold text-emerald-300">{datasetMetrics.dataQuality}%</p>
                    </div>
                  </div>
                ) : null}
              </div>
              ) : null}

              {type === "modelTrainer" ? (
                <div className="rounded-xl border border-fuchsia-500/20 bg-fuchsia-500/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-fuchsia-200">Training Controls</p>
                  <div className="mt-4 space-y-5">
                    {numberInput("Epochs", coerceNumber(draft.epochs, 12), `${coerceNumber(draft.epochs, 12)} epochs`, 1, 100, 1, (next) =>
                      setDraft((previous) => ({ ...previous, epochs: next }))
                    )}
                    {numberInput("Batch size", coerceNumber(draft.batchSize, 32), `Batch ${coerceNumber(draft.batchSize, 32)}`, 8, 256, 8, (next) =>
                      setDraft((previous) => ({ ...previous, batchSize: next }))
                    )}
                    {numberInput("Image size", coerceNumber(draft.imageSize, 224), `${coerceNumber(draft.imageSize, 224)} px`, 64, 512, 32, (next) =>
                      setDraft((previous) => ({ ...previous, imageSize: next }))
                    )}
                    {numberInput("Training progress", coerceNumber(draft.trainingProgress, 60), `${coerceNumber(draft.trainingProgress, 60)}%`, 0, 100, 1, (next) =>
                      setDraft((previous) => ({ ...previous, trainingProgress: next }))
                    )}
                  </div>
                  <div className="mt-5 h-40 rounded-lg border border-border bg-background/70 p-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trainingSeries}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="epoch" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" domain={[0, 1]} />
                        <Tooltip />
                    <Line type="monotone" dataKey="accuracy" stroke="#e879f9" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="f1" stroke="#38bdf8" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {trainingMetrics ? (
                <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs text-muted-foreground">
                  <div className="rounded-lg border border-border bg-background/60 px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Expected accuracy</p>
                    <p className="mt-1 text-sm font-semibold text-fuchsia-300">
                      {(trainingMetrics.expectedAccuracy * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-background/60 px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Duration</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{trainingMetrics.trainingDuration} min</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background/60 px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Progress</p>
                    <p className="mt-1 text-sm font-semibold text-sky-300">{trainingMetrics.progress}%</p>
                  </div>
                </div>
              ) : null}
            </div>
              ) : null}

              {type === "evaluator" ? (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-emerald-200">Evaluation Metrics</p>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
                    <div className="rounded-lg border border-emerald-400/20 bg-background/60 p-3">
                      <div className="text-muted-foreground">Accuracy</div>
                      <div className="mt-1 text-lg font-semibold text-foreground">{accuracy}%</div>
                    </div>
                    <div className="rounded-lg border border-emerald-400/20 bg-background/60 p-3">
                      <div className="text-muted-foreground">F1 Score</div>
                      <div className="mt-1 text-lg font-semibold text-foreground">{f1}%</div>
                    </div>
                    <div className="rounded-lg border border-emerald-400/20 bg-background/60 p-3">
                      <div className="text-muted-foreground">Confusion</div>
                      <div className="mt-1 text-lg font-semibold text-foreground">{coerceNumber(draft.confusionTotal, 180)}</div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-5">
                    {numberInput("Accuracy", coerceNumber(draft.accuracy, 0.89), `${accuracy}%`, 0.5, 0.99, 0.01, (next) =>
                      setDraft((previous) => ({ ...previous, accuracy: next }))
                    )}
                    {numberInput("F1 score", coerceNumber(draft.f1Score, 0.85), `${f1}%`, 0.5, 0.99, 0.01, (next) =>
                      setDraft((previous) => ({ ...previous, f1Score: next }))
                    )}
                    {numberInput("Confusion volume", coerceNumber(draft.confusionTotal, 180), `${coerceNumber(draft.confusionTotal, 180)} samples`, 20, 1000, 10, (next) =>
                      setDraft((previous) => ({ ...previous, confusionTotal: next }))
                    )}
                  </div>
                  <label className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={draft.successCriteriaMet ?? true}
                      onChange={(event) => {
                        setDraft((previous) => ({ ...previous, successCriteriaMet: event.target.checked }));
                      }}
                      className="h-4 w-4 rounded border-border bg-input text-emerald-400"
                    />
                    Success criteria met
                  </label>
                  <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="h-40 rounded-lg border border-border bg-background/70 p-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={trainingSeries}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                          <XAxis dataKey="epoch" stroke="#94a3b8" />
                          <YAxis stroke="#94a3b8" domain={[0, 1]} />
                          <Tooltip />
                          <Line type="monotone" dataKey="accuracy" stroke="#34d399" strokeWidth={2} dot={false} />
                          <Line type="monotone" dataKey="f1" stroke="#60a5fa" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="h-40 rounded-lg border border-border bg-background/70 p-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={confusionSeries}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                          <XAxis dataKey="name" stroke="#94a3b8" />
                          <YAxis stroke="#94a3b8" />
                          <Tooltip />
                          <Bar dataKey="value" fill="#34d399" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              ) : null}

              {type === "mlopsDeployer" ? (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-amber-200">Deployment Controls</p>
                  <div className="mt-4 space-y-4">
                    <label className="block space-y-2">
                      <span className="text-sm text-muted-foreground">Target platform</span>
                      <select
                        value={draft.targetPlatform ?? "Kubernetes"}
                        onChange={(event) => {
                          setDraft((previous) => ({ ...previous, targetPlatform: event.target.value }));
                        }}
                        className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground"
                      >
                        <option value="Kubernetes">Kubernetes</option>
                        <option value="Docker Compose">Docker Compose</option>
                        <option value="Cloud Run">Cloud Run</option>
                      </select>
                    </label>
                    {numberInput("Replicas", coerceNumber(draft.replicas, 3), `${coerceNumber(draft.replicas, 3)} replicas`, 1, 20, 1, (next) =>
                      setDraft((previous) => ({ ...previous, replicas: next }))
                    )}
                    {numberInput("Rollout", coerceNumber(draft.rolloutPercent, 50), `${coerceNumber(draft.rolloutPercent, 50)}% live`, 0, 100, 1, (next) =>
                      setDraft((previous) => ({ ...previous, rolloutPercent: next }))
                    )}
                  </div>
                  {deploymentMetrics ? (
                    <div className="mt-4 grid grid-cols-2 gap-3 text-center text-xs text-muted-foreground">
                      <div className="rounded-lg border border-amber-700/40 bg-background/60 px-3 py-2">
                        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Confidence</p>
                        <p className="mt-1 text-sm font-semibold text-amber-300">{deploymentMetrics.deploymentConfidence}%</p>
                      </div>
                      <div className="rounded-lg border border-amber-700/40 bg-background/60 px-3 py-2">
                        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Scale headroom</p>
                        <p className="mt-1 text-sm font-semibold text-foreground">{deploymentMetrics.scaleHeadroom}%</p>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {type === "monitor" ? (
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-rose-200">Monitoring and Drift</p>
                  <div className="mt-4 space-y-5">
                    {numberInput("Drift score", drift, `${drift}%`, 0, 100, 1, (next) =>
                      setDraft((previous) => ({ ...previous, driftScore: next }))
                    )}
                    {numberInput("Feedback items", coerceNumber(draft.feedbackItems, 24), `${coerceNumber(draft.feedbackItems, 24)} reports`, 0, 500, 1, (next) =>
                      setDraft((previous) => ({ ...previous, feedbackItems: next }))
                    )}
                    <label className="flex items-center gap-3 text-sm text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={draft.autoRetrainReady ?? true}
                        onChange={(event) => {
                          setDraft((previous) => ({ ...previous, autoRetrainReady: event.target.checked }));
                        }}
                        className="h-4 w-4 rounded border-border bg-input text-rose-400"
                      />
                      Auto-retrain XP bonus ready
                    </label>
                  </div>
                <div
                  className={`mt-4 rounded-lg border px-3 py-2 text-sm ${
                    drift > 25 ? "border-amber-400/40 bg-amber-500/10 text-amber-200" : "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                  }`}
                >
                  {drift > 25 ? "Drift threshold exceeded. Queue retraining." : "Drift is within the current safe threshold."}
                </div>
                {monitorMetrics ? (
                  <div className="mt-3 grid grid-cols-2 gap-3 text-center text-xs text-muted-foreground">
                    <div className="rounded-lg border border-rose-700/50 bg-background/60 px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Drift risk</p>
                      <p className="mt-1 text-sm font-semibold text-rose-300">{monitorMetrics.driftRisk}%</p>
                    </div>
                    <div className="rounded-lg border border-rose-700/50 bg-background/60 px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Retrain ready</p>
                      <p className="mt-1 text-sm font-semibold text-emerald-300">
                        {monitorMetrics.retrainBonusReady ? "Yes" : "No"}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
              ) : null}
            </div>

            {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={submit}
                className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!parsedConfig.success || !node}
              >
                Apply Changes
              </button>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-accent"
              >
                Cancel
              </button>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
