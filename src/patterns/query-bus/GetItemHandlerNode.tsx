import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './GetItemHandlerNode.module.css';
import {GetItemHandler} from './GetItemHandler.tsx';

export type GetItemHandlerNodeData = {
  model: GetItemHandler;
};

type GetItemHandlerNodeType = Node<GetItemHandlerNodeData, 'GetItemHandler'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function GetItemHandlerNode(_props: NodeProps<GetItemHandlerNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>GetItemHandler</span>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
