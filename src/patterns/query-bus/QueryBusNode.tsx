import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './QueryBusNode.module.css';
import {QueryBus} from './QueryBus.tsx';

export type QueryBusNodeData = {
  model: QueryBus;
};

type QueryBusNodeType = Node<QueryBusNodeData, 'QueryBus'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function QueryBusNode(_props: NodeProps<QueryBusNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} style={{left: 8}} id="forward-target"/>
      <Handle type="source" position={Position.Left} style={{left: 8}} id="backward-source"/>
      <svg
        className={styles.cylinder}
        viewBox="0 0 200 80"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M 20 4 A 12 36 0 0 0 20 76" className={styles.cap} />
        <line x1="20" y1="4" x2="180" y2="4" className={styles.side} />
        <line x1="20" y1="76" x2="180" y2="76" className={styles.side} />
        <ellipse cx="180" cy="40" rx="12" ry="36" className={styles.cap} />
      </svg>
      <div className={styles.label}>
        <span className={styles.typeLabel}>QUERY BUS</span>
        <span className={styles.name}>QueryBus</span>
      </div>
      <Handle type="source" position={Position.Right} style={{right: 8}} id="forward-source" />
      <Handle type="target" position={Position.Right} style={{right: 8}} id="backward-target" />
    </div>
  );
}
