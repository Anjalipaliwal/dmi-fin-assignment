// Sentence shown when a list request fails. The status code is not shown on screen.
export function loadErrorMessage(name: string): string {
  return `${name} could not be loaded. Try again.`;
}
