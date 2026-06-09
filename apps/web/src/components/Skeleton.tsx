interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

/** Single shimmer block. Compose for richer loading placeholders. */
export function Skeleton({ className, style }: SkeletonProps) {
  return <div className={`skeleton ${className ?? ""}`.trim()} style={style} aria-hidden="true" />;
}

/** Chart-shaped placeholder used while admin async data loads. */
export function ChartSkeleton() {
  return (
    <div className="adm-card" aria-busy="true">
      <div className="adm-card-head">
        <Skeleton style={{ width: 160, height: 14 }} />
      </div>
      <Skeleton style={{ width: "100%", height: 220, borderRadius: 12 }} />
    </div>
  );
}

/** List-shaped placeholder (e.g. session timeline). */
export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="adm-card" aria-busy="true">
      <div className="adm-card-head">
        <Skeleton style={{ width: 140, height: 14 }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} style={{ width: "100%", height: 34, borderRadius: 8 }} />
        ))}
      </div>
    </div>
  );
}
