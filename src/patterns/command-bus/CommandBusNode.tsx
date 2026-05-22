import {Handle, Position, type Node, type NodeProps} from '@xyflow/react';
import styles from './CommandBusNode.module.css';
import {CommandBus} from './CommandBus.ts';

export type CommandBusNodeData = {
  commandBus: CommandBus;
};

type CommandBusNodeType = Node<CommandBusNodeData, 'commandBus'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function CommandBusNode(_props: NodeProps<CommandBusNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} className={styles.handle} />
      <svg
        className={styles.cylinder}
        viewBox="0 0 200 80"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <ellipse cx="20" cy="40" rx="12" ry="36" className={styles.cap} />
        <line x1="20" y1="4" x2="180" y2="4" className={styles.side} />
        <line x1="20" y1="76" x2="180" y2="76" className={styles.side} />
        <ellipse cx="180" cy="40" rx="12" ry="36" className={styles.cap} />
      </svg>
      <div className={styles.label}>
        <span className={styles.typeLabel}>COMMAND BUS</span>
        <span className={styles.name}>CommandBus</span>
      </div>
      <Handle type="source" position={Position.Right} className={styles.handle} />
    </div>
  );
}
