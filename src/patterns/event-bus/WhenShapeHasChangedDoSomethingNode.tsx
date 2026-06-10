import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './WhenShapeHasChangedDoSomethingNode.module.css';
import {WhenShapeHasChangedDoSomething} from './WhenShapeHasChangedDoSomething.tsx';

export type WhenShapeHasChangedDoSomethingNodeData = {
  model: WhenShapeHasChangedDoSomething;
};

type WhenShapeHasChangedDoSomethingNodeType = Node<WhenShapeHasChangedDoSomethingNodeData, 'WhenShapeHasChangedDoSomething'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function WhenShapeHasChangedDoSomethingNode(_props: NodeProps<WhenShapeHasChangedDoSomethingNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} id="forward-target" />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>WhenShapeHasChangedDoSomethingNode</span>
    </div>
  );
}
