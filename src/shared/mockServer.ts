/**
 * Settings for the mock API, so loading, error and empty states
 * can be tested without a real backend.
 *
 * Plain TypeScript (no window/DOM), so it works on web and React Native.
 * The web app sets the mode from the URL, e.g. ?mock=error (see src/main.tsx).
 *
 *   normal      – data loads after a short delay
 *   slow        – long delay, to see loading states
 *   empty       – APIs return no data
 *   error       – every request fails
 *   save-error  – data loads, but saving (e.g. Approve) fails
 */

export const MOCK_MODES = ["normal", "slow", "empty", "error", "save-error"] as const;
export type MockMode = (typeof MOCK_MODES)[number];

type RequestKind = "read" | "write";

let currentMode: MockMode = "normal";

export function setMockMode(mode: MockMode): void {
  currentMode = mode;
}

export function getMockMode(): MockMode {
  return currentMode;
}

export function isMockMode(value: string | null): value is MockMode {
  return MOCK_MODES.some((mode) => mode === value);
}

/** Waits like a network request would, and fails when the mode says so. */
export async function simulateRequest(kind: RequestKind): Promise<void> {
  const delayMs = currentMode === "slow" ? 2500 : 500;
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  const shouldFail = currentMode === "error" || (currentMode === "save-error" && kind === "write");
  if (shouldFail) {
    throw new Error("The server could not be reached. Please try again.");
  }
}
