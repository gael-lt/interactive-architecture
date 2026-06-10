import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import {useState} from 'react';
import styles from './QueryBusClientNode.module.css';
import {QueryBusClient} from './QueryBusClient.tsx';

export type QueryBusClientNodeData = {
  model: QueryBusClient;
};

type QueryBusClientNodeType = Node<QueryBusClientNodeData, 'QueryBusClient'>;

export function QueryBusClientNode({data}: NodeProps<QueryBusClientNodeType>) {
  const [lastResult, setLastResult] = useState<{ label: string; value: string } | null>(null);

  const handleGetColor = async () => {
    const color = await data.model.onGetItemColor();
    setLastResult({ label: 'color', value: color });
  };

  const handleGetShape = async () => {
    const shape = await data.model.onGetItemShape();
    setLastResult({ label: 'shape', value: shape });
  };

  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>CLIENT</span>
      <span className={styles.name}>dispatch(query)</span>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={() => { void handleGetColor(); }}
        >
          Get color
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => { void handleGetShape(); }}
        >
          Get shape
        </button>
      </div>
      {lastResult !== null && (
        <div className={styles.result}>
          <span className={styles.resultLabel}>Result:</span>
          <span className={styles.resultValue}>{lastResult.label}={lastResult.value}</span>
        </div>
      )}
      <Handle type="source" position={Position.Right} id="forward-source" />
      <Handle type="target" position={Position.Right} id="backward-target" />
    </div>
  );
}
