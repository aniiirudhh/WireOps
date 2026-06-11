import { useEffect, useState } from "react";
import { devSimDb, type XPEventRecord } from "@wireops/core";
import { funnelSnapshot } from "@/lib/telemetry";
import {
  computeActivationFunnel,
  computeRecommendationCtr,
  computeRetentionApprox,
  computeWvs,
  formatPercent,
  type FunnelStep,
  type RetentionApprox,
  type SurfaceCtr
} from "@/lib/productMetrics";

interface PanelData {
  readonly funnel: FunnelStep[];
  readonly ctrs: SurfaceCtr[];
  readonly wvs: number;
  readonly retention: RetentionApprox;
}

function buildPanelData(events: readonly XPEventRecord[]): PanelData {
  const counts = funnelSnapshot();
  const now = Date.now();
  return {
    funnel: computeActivationFunnel(counts),
    ctrs: computeRecommendationCtr(counts),
    wvs: computeWvs(events, now),
    retention: computeRetentionApprox(events, now)
  };
}

export function FunnelPanel() {
  const [data, setData] = useState<PanelData | null>(null);

  useEffect(() => {
    void devSimDb.xpEvents
      .toArray()
      .then((events) => setData(buildPanelData(events)))
      .catch(() => setData(buildPanelData([])));
  }, []);

  if (!data) return null;

  const retentionLabel = (value: boolean | null) =>
    value === null ? "n/a yet" : value ? "retained" : "not retained";

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h3>Product funnel</h3>
        <span style={{ fontSize: 11, color: "var(--ink-3)" }}>this device only</span>
      </div>

      <div className="space-y-4" style={{ fontSize: 13 }}>
        <section>
          <h4 style={{ fontSize: 12, color: "var(--ink-3)", marginBottom: 6 }}>Activation funnel</h4>
          <ul className="space-y-1">
            {data.funnel.map((step) => (
              <li key={step.event} className="flex items-center justify-between">
                <span>{step.label}</span>
                <span>
                  {step.count}
                  {step.conversionFromPrev !== null && (
                    <span style={{ color: "var(--ink-3)", marginLeft: 8 }}>
                      {formatPercent(step.conversionFromPrev)} of prev
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4 style={{ fontSize: 12, color: "var(--ink-3)", marginBottom: 6 }}>Recommendation CTR</h4>
          <ul className="space-y-1">
            {data.ctrs.map((c) => (
              <li key={c.surface} className="flex items-center justify-between">
                <span style={{ textTransform: "capitalize" }}>{c.surface}</span>
                <span>
                  {c.clicks}/{c.shown}
                  <span style={{ color: "var(--ink-3)", marginLeft: 8 }}>{formatPercent(c.ctr)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4 style={{ fontSize: 12, color: "var(--ink-3)", marginBottom: 6 }}>
            North star + retention (this device only)
          </h4>
          <ul className="space-y-1">
            <li className="flex items-center justify-between">
              <span>Weekly Validated Scenarios (trailing 7d)</span>
              <span>{data.wvs}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>D1 retention (approx.)</span>
              <span>{retentionLabel(data.retention.d1)}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>W1 retention (approx.)</span>
              <span>{retentionLabel(data.retention.w1)}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Active days (first: {data.retention.firstActiveDay ?? "—"})</span>
              <span>{data.retention.activeDayCount}</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
