import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { logger } from "@wireops/core";
import "@wireops/scenarios";

document.documentElement.classList.add("dark");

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
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
