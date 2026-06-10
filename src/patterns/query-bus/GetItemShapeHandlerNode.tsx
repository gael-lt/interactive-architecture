import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './GetItemShapeHandlerNode.module.css';
import {GetItemShapeHandler} from './GetItemShapeHandler.tsx';

export type GetItemShapeHandlerNodeData = {
  model: GetItemShapeHandler;
};

type GetItemShapeHandlerNodeType = Node<GetItemShapeHandlerNodeData, 'GetItemShapeHandler'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function GetItemShapeHandlerNode(_props: NodeProps<GetItemShapeHandlerNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} id="forward-target" />
      <Handle type="source" position={Position.Left} id="backward-source" />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>GetItemShapeHandler</span>
    </div>
  );
}
