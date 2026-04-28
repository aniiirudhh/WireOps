import { createMachine } from "xstate";

export const sceneMachine = createMachine({
  id: "sceneLifecycle",
  initial: "idle",
  states: {
    idle: {
      on: {
        START: "editing"
      }
    },
    editing: {
      on: {
        SAVE: "saving",
        RESET: "idle"
      }
    },
    saving: {
      on: {
        SUCCESS: "editing",
        FAIL: "editing"
      }
    }
  }
});
