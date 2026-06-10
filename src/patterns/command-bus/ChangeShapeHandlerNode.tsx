import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './ChangeShapeHandlerNode.module.css';
import {ChangeShapeHandler} from './ChangeShapeHandler.tsx';

export type ChangeShapeHandlerNodeData = {
  model: ChangeShapeHandler;
};

type ChangeShapeHandlerNodeType = Node<ChangeShapeHandlerNodeData, 'ChangeShapeHandler'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ChangeShapeHandlerNode(_props: NodeProps<ChangeShapeHandlerNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} id="forward-target" />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>ChangeShapeHandler</span>
    </div>
  );
}
