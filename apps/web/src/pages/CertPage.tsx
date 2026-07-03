import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, ShieldAlert, ShieldX } from "lucide-react";

// Shape returned by GET /api/cert/:id. Public — never includes the full holder
// email (the endpoint masks it).
interface CertResult {
  valid: boolean;
  revoked?: boolean;
  trackId?: string;
  issuedAt?: string;
  holder?: string;
}

type FetchState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "loaded"; result: CertResult };

// "cloud-foundations" -> "Cloud Foundations". Track ids are opaque slugs; we have
// no track catalog on the public surface, so humanize the slug for display.
function humanizeTrack(trackId: string): string {
  return trackId
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatIssued(issuedAt: string): string {
  const parsed = Date.parse(issuedAt);
  if (Number.isNaN(parsed)) return issuedAt;
  return new Date(parsed).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function CertShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-6 py-16">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to WireOps
        </Link>
        {children}
      </div>
    </main>
  );
}

function ValidCert({ result }: { result: CertResult }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/40 p-8 shadow-xl backdrop-blur-md sm:p-10">
      <div className="flex items-center gap-3 text-emerald-400">
        <BadgeCheck className="h-7 w-7" aria-hidden="true" />
        <p className="text-sm font-medium uppercase tracking-wide">Verified Certificate</p>
      </div>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">
        {result.trackId ? humanizeTrack(result.trackId) : "Track Completion"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">Track completion certificate</p>

      <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Awarded to</dt>
          <dd className="mt-1 font-medium text-foreground">{result.holder ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Issued</dt>
          <dd className="mt-1 font-medium text-foreground">
            {result.issuedAt ? formatIssued(result.issuedAt) : "—"}
          </dd>
        </div>
      </dl>

      <p className="mt-8 border-t border-border/50 pt-4 text-xs text-muted-foreground">
        Verified by WireOps
      </p>
    </div>
  );
}

function InvalidCert({ revoked }: { revoked: boolean }) {
  const Icon = revoked ? ShieldAlert : ShieldX;
  return (
    <div className="rounded-2xl border border-border/60 bg-card/40 p-8 shadow-xl backdrop-blur-md sm:p-10">
      <div className="flex items-center gap-3 text-destructive">
        <Icon className="h-7 w-7" aria-hidden="true" />
        <p className="text-sm font-medium uppercase tracking-wide">
          {revoked ? "Certificate Revoked" : "Not Verified"}
        </p>
      </div>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">
        {revoked ? "This certificate has been revoked" : "This certificate could not be verified"}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {revoked
          ? "The issuer has revoked this certificate, so it is no longer valid."
          : "The certificate id is unknown or its signature did not match. It may have been mistyped, tampered with, or never issued by WireOps."}
      </p>
    </div>
  );
}

export function CertPage() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<FetchState>({ status: "loading" });

  useEffect(() => {
    if (!id) {
      setState({ status: "error" });
      return;
    }
    let cancelled = false;
    setState({ status: "loading" });

    (async () => {
      try {
        const response = await fetch(`/api/cert/${encodeURIComponent(id)}`, {
          headers: { Accept: "application/json" }
        });
        // 5xx (e.g. 503 when cert verification is unprovisioned) is "service
        // unavailable", not "certificate invalid" — route it to the error state
        // rather than rendering a misleading could-not-verify card.
        if (response.status >= 500) {
          if (!cancelled) setState({ status: "error" });
          return;
        }
        const result = (await response.json()) as CertResult;
        if (!cancelled) setState({ status: "loaded", result });
      } catch {
        if (!cancelled) setState({ status: "error" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.status === "loading") {
    return (
      <CertShell>
        <div className="flex h-[40vh] items-center justify-center text-sm text-muted-foreground">
          Verifying certificate...
        </div>
      </CertShell>
    );
  }

  if (state.status === "error") {
    return (
      <CertShell>
        <div className="rounded-2xl border border-border/60 bg-card/40 p-8 text-sm text-muted-foreground shadow-xl backdrop-blur-md">
          We could not reach the verification service. Please try again later.
        </div>
      </CertShell>
    );
  }

  const { result } = state;
  return (
    <CertShell>
      {result.valid ? (
        <ValidCert result={result} />
      ) : (
        <InvalidCert revoked={Boolean(result.revoked)} />
      )}
    </CertShell>
  );
}
