import { Handle, Position } from '@xyflow/react';
import type { Node, NodeProps } from '@xyflow/react';
import styles from './TerminalNode.module.css';
import type { AccentName } from './terminalTypes';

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
