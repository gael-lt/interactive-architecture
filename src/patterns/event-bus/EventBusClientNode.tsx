import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './EventBusClientNode.module.css';
import {EventBusClient} from './EventBusClient.tsx';

export type EventBusClientNodeData = {
  client: EventBusClient;
};

type EventBusClientNodeType = Node<EventBusClientNodeData, 'EventBusClient'>;

export function EventBusClientNode({data}: NodeProps<EventBusClientNodeType>) {
  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>CLIENT</span>
      <span className={styles.name}>dispatch(command)</span>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={() => { void data.client.onShapeHasChanged(); }}
        >
          Shape has changed
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => data.client.onColorHasChanged()}
        >
          Color has changed
        </button>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
