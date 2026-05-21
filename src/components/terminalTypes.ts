export type AccentName = 'cyan' | 'violet' | 'orange' | 'green' | 'blue' | 'yellow';

export const ACCENT_NAMES: AccentName[] = [
  'cyan', 'violet', 'orange', 'green', 'blue', 'yellow',
];

// Keep these hex values in sync with the matching --<name>-* tokens in src/styles/blueprint.css
export const ACCENT_COLORS: Record<AccentName, string> = {
  cyan: '#22d3ee',
  violet: '#a78bfa',
  orange: '#fb923c',
  green: '#22c55e',
  blue: '#3b82f6',
  yellow: '#eab308',
};

export function isValidAccent(value: string): value is AccentName {
  return ACCENT_NAMES.includes(value as AccentName);
}
