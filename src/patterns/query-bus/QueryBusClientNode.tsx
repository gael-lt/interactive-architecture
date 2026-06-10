import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import {useState} from 'react';
import styles from './QueryBusClientNode.module.css';
import {QueryBusClient} from './QueryBusClient.tsx';
import type {ItemResult} from './ItemResult.ts';

export type QueryBusClientNodeData = {
  model: QueryBusClient;
};

type QueryBusClientNodeType = Node<QueryBusClientNodeData, 'QueryBusClient'>;

export function QueryBusClientNode({data}: NodeProps<QueryBusClientNodeType>) {
  const [result, setResult] = useState<ItemResult | null>(null);

  const handleClick = async () => {
    const itemResult = await data.model.onGetItem();
    setResult(itemResult);
  };

  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>CLIENT</span>
      <span className={styles.name}>dispatch(query)</span>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={() => { void handleClick(); }}
        >
          Get item
        </button>
      </div>
      {result !== null && (
        <div className={styles.result}>
          <span className={styles.resultLabel}>Result:</span>
          <span className={styles.resultValue}>shape={result.shape}, color={result.color}</span>
        </div>
      )}
      <Handle type="source" position={Position.Right} id="forward-source" />
      <Handle type="target" position={Position.Right} id="backward-target" />
    </div>
  );
}
