import { describe, it, expect, beforeEach } from "vitest";
import { useProgressStore } from "../useProgressStore";
import { devSimDb } from "../../lib/db";

async function resetStore() {
  await devSimDb.xpEvents.clear();
  await devSimDb.savedCanvases.clear();
  useProgressStore.setState({
    xp: 0,
    level: "Developer",
    savedCanvases: [],
    hydrated: false,
    isSyncing: false
  });
}

beforeEach(async () => {
  await resetStore();
});

describe("resolveLevelByXp (via store state)", () => {
  it("starts at Developer level", () => {
    expect(useProgressStore.getState().level).toBe("Developer");
  });

  it("level is Cloud Architect at 600 XP", async () => {
    await useProgressStore.getState().addXP(600, "test");
    expect(useProgressStore.getState().level).toBe("Cloud Architect");
  });

  it("level is DevOps Legend at 1800 XP", async () => {
    await useProgressStore.getState().addXP(1800, "test");
    expect(useProgressStore.getState().level).toBe("DevOps Legend");
  });

  it("stays Developer below 600 XP", async () => {
    await useProgressStore.getState().addXP(599, "test");
    expect(useProgressStore.getState().level).toBe("Developer");
  });
});

describe("addXP", () => {
  it("increases xp state by the delta", async () => {
    await useProgressStore.getState().addXP(100, "scenario_complete");
    expect(useProgressStore.getState().xp).toBe(100);
  });

  it("accumulates xp across multiple calls", async () => {
    await useProgressStore.getState().addXP(100, "first");
    await useProgressStore.getState().addXP(200, "second");
    expect(useProgressStore.getState().xp).toBe(300);
  });

  it("writes an xpEvent row to Dexie", async () => {
    await useProgressStore.getState().addXP(120, "basic-deployment");
    const events = await devSimDb.xpEvents.toArray();
    expect(events).toHaveLength(1);
    expect(events[0]?.delta).toBe(120);
    expect(events[0]?.reason).toBe("basic-deployment");
  });

  it("xpEvent has a createdAt timestamp", async () => {
    const before = Date.now();
    await useProgressStore.getState().addXP(50, "test");
    const events = await devSimDb.xpEvents.toArray();
    expect(events[0]?.createdAt).toBeGreaterThanOrEqual(before);
  });
});

describe("awardScenarioXP", () => {
  it("awards base XP without autoRetrainBonus", async () => {
    const awarded = await useProgressStore.getState().awardScenarioXP({ baseXp: 120, reason: "scenario" });
    expect(awarded).toBe(120);
    expect(useProgressStore.getState().xp).toBe(120);
  });

  it("adds 75 bonus XP when autoRetrainBonus is true", async () => {
    const awarded = await useProgressStore.getState().awardScenarioXP({
      baseXp: 120,
      autoRetrainBonus: true,
      reason: "scenario"
    });
    expect(awarded).toBe(195);
    expect(useProgressStore.getState().xp).toBe(195);
  });

  it("does not add bonus when autoRetrainBonus is false", async () => {
    const awarded = await useProgressStore.getState().awardScenarioXP({
      baseXp: 120,
      autoRetrainBonus: false,
      reason: "scenario"
    });
    expect(awarded).toBe(120);
  });
});

describe("hydrate", () => {
  it("restores xp from Dexie on hydrate", async () => {
    await devSimDb.xpEvents.add({ delta: 300, reason: "previous_session", createdAt: Date.now() });
    await devSimDb.xpEvents.add({ delta: 150, reason: "previous_session_2", createdAt: Date.now() });
    await useProgressStore.getState().hydrate();
    expect(useProgressStore.getState().xp).toBe(450);
    expect(useProgressStore.getState().hydrated).toBe(true);
  });

  it("resolves correct level after hydrate", async () => {
    await devSimDb.xpEvents.add({ delta: 700, reason: "bulk", createdAt: Date.now() });
    await useProgressStore.getState().hydrate();
    expect(useProgressStore.getState().level).toBe("Cloud Architect");
  });
});

describe("clearProgress", () => {
  it("resets xp to 0 and clears Dexie", async () => {
    await useProgressStore.getState().addXP(500, "test");
    await useProgressStore.getState().clearProgress();
    expect(useProgressStore.getState().xp).toBe(0);
    const events = await devSimDb.xpEvents.toArray();
    expect(events).toHaveLength(0);
  });
});
