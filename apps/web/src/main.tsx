import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import "./styles/wireops-design.css";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { assertScenarioCatalogReady, logger } from "@wireops/core";
import { initTelemetry } from "@/lib/telemetry";
import { watchRegistrationForUpdates } from "@/lib/swUpdate";
import { SwUpdateBanner } from "@/components/SwUpdateBanner";
import "@wireops/scenarios";

assertScenarioCatalogReady();
initTelemetry();

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        watchRegistrationForUpdates(registration);
      })
      .catch((error) => {
        logger.warn("serviceWorker", "Registration failed", error);
      });
  });
}

document.documentElement.classList.add("dark");

const basename = import.meta.env.BASE_URL;

window.addEventListener("error", (event) => {
  logger.error("window.onerror", event.message, { filename: event.filename, lineno: event.lineno, colno: event.colno, stack: event.error?.stack });
});

window.addEventListener("unhandledrejection", (event) => {
  const reason = event.reason instanceof Error ? { message: event.reason.message, stack: event.reason.stack } : event.reason;
  logger.error("unhandledrejection", String(event.reason), reason);
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter basename={basename}>
        <App />
        <SwUpdateBanner />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
