import { scenePayloadSchema, type ScenePayload } from "@wireops/core";

function toBase64Url(input: Uint8Array): string {
  let binary = "";
  for (const byte of input) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const output = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    output[index] = binary.charCodeAt(index);
  }
  return output;
}

export function encodeScene(scene: ScenePayload): string {
  const serialized = JSON.stringify(scene);
  return toBase64Url(new TextEncoder().encode(serialized));
}

export function decodeScene(sceneParam: string): ScenePayload | null {
  try {
    const bytes = fromBase64Url(sceneParam);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    const validated = scenePayloadSchema.safeParse(parsed);
    if (!validated.success) {
      return null;
    }
    return validated.data as ScenePayload;
  } catch {
    return null;
  }
}
