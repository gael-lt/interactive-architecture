import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './CommandBusClientNode.module.css';
import {CommandBusClient} from './CommandBusClient.tsx';

export type CommandBusClientNodeData = {
  model: CommandBusClient;
};

type CommandBusClientNodeType = Node<CommandBusClientNodeData, 'CommandBusClient'>;

export function CommandBusClientNode({data}: NodeProps<CommandBusClientNodeType>) {
  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>CLIENT</span>
      <span className={styles.name}>dispatch(command)</span>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={() => { void data.model.onChangeShape(); }}
        >
          Change shape
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => data.model.onChangeColor()}
        >
          Change color
        </button>
      </div>
      <Handle type="source" position={Position.Right} id="forward-source" />
    </div>
  );
}
