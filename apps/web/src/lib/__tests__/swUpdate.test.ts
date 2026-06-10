import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyUpdate,
  isUpdateWaiting,
  resetSwUpdateStateForTests,
  subscribeToSwWaiting,
} from "../swUpdate";

beforeEach(() => {
  resetSwUpdateStateForTests();
});

describe("isUpdateWaiting", () => {
  it("returns true when a worker is waiting and a controller exists", () => {
    expect(isUpdateWaiting({ waiting: {} as ServiceWorker }, true)).toBe(true);
  });

  it("returns false on first install (no controller)", () => {
    expect(isUpdateWaiting({ waiting: {} as ServiceWorker }, false)).toBe(false);
  });

  it("returns false when nothing is waiting", () => {
    expect(isUpdateWaiting({ waiting: null }, true)).toBe(false);
  });
});

describe("subscribeToSwWaiting", () => {
  it("returns an unsubscribe function", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToSwWaiting(listener);
    expect(typeof unsubscribe).toBe("function");
    unsubscribe();
  });
});

describe("applyUpdate", () => {
  it("posts SKIP_WAITING and reloads once on controllerchange", () => {
    const handlers: Array<() => void> = [];
    vi.stubGlobal("navigator", {
      serviceWorker: {
        addEventListener: (_: string, handler: () => void) => handlers.push(handler),
        controller: {},
      },
    });

    const postMessage = vi.fn();
    const reload = vi.fn();
    applyUpdate({ postMessage } as unknown as ServiceWorker, reload);

    expect(postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" });

    // Fire controllerchange multiple times; reload must run exactly once.
    handlers.forEach((handler) => handler());
    handlers.forEach((handler) => handler());
    expect(reload).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
  });
});
