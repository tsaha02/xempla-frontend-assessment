/** `catch` gives `unknown` in TypeScript, so turn it into a readable message. */
export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
