/* Service-worker update detection (PRD epic 1.5).
   Detects a new waiting service worker and lets the UI offer an explicit
   "Reload" action. Never auto-reloads — the user may be mid-scenario. */

export type SwWaitingListener = (waiting: ServiceWorker) => void;

const listeners = new Set<SwWaitingListener>();
let knownWaiting: ServiceWorker | null = null;
let reloading = false;

/** Test-only: reset module-level state so tests stay isolated. */
export function resetSwUpdateStateForTests(): void {
  knownWaiting = null;
  reloading = false;
}

function notifyWaiting(waiting: ServiceWorker): void {
  knownWaiting = waiting;
  listeners.forEach((listener) => listener(waiting));
}

/** Subscribe to "a new version is waiting" notifications. Returns unsubscribe. */
export function subscribeToSwWaiting(listener: SwWaitingListener): () => void {
  listeners.add(listener);
  if (knownWaiting) listener(knownWaiting);
  return () => {
    listeners.delete(listener);
  };
}

/** True when a new installed worker is waiting AND an old one controls the page.
    (Without a controller this is a first install — nothing to update.) */
export function isUpdateWaiting(
  registration: Pick<ServiceWorkerRegistration, "waiting">,
  hasController: boolean
): boolean {
  return hasController && registration.waiting != null;
}

/** Watch a registration for an update entering the waiting state. */
export function watchRegistrationForUpdates(
  registration: ServiceWorkerRegistration,
  hasController: () => boolean = () => navigator.serviceWorker.controller != null
): void {
  if (isUpdateWaiting(registration, hasController())) {
    notifyWaiting(registration.waiting!);
  }

  registration.addEventListener("updatefound", () => {
    const installing = registration.installing;
    if (!installing) return;
    installing.addEventListener("statechange", () => {
      if (installing.state === "installed" && hasController()) {
        notifyWaiting(installing);
      }
    });
  });
}

/** Tell the waiting worker to activate, then reload once it takes control.
    The `reloading` flag guards against reload loops. */
export function applyUpdate(
  waiting: ServiceWorker,
  reload: () => void = () => window.location.reload()
): void {
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {
      if (reloading) return;
      reloading = true;
      reload();
    },
    { once: true }
  );
  waiting.postMessage({ type: "SKIP_WAITING" });
}
