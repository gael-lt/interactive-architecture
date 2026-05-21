import { Handle, Position } from '@xyflow/react';
import type { Node, NodeProps } from '@xyflow/react';
import styles from './TerminalNode.module.css';

export type AccentName = 'cyan' | 'violet' | 'orange' | 'green' | 'blue' | 'yellow';

export const ACCENT_NAMES: AccentName[] = [
  'cyan', 'violet', 'orange', 'green', 'blue', 'yellow',
];

// Keep these hex values in sync with the matching --color-* tokens in src/styles/blueprint.css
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

export type TerminalNodeData = {
  typeLabel: string;
  name: string;
  accent: AccentName;
  active: boolean;
};

type TerminalNodeType = Node<TerminalNodeData, 'terminal'>;

export function TerminalNode({ data }: NodeProps<TerminalNodeType>) {
  const className = [styles.node, data.active ? styles.active : '']
    .filter(Boolean)
    .join(' ');
  return (
    <div className={className} data-accent={data.accent}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>{data.typeLabel}</span>
      <span className={styles.name}>{data.name}</span>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
