import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './WhenShapeHasChangedDoSomethingElseNode.module.css';
import {WhenShapeHasChangedDoSomethingElse} from './WhenShapeHasChangedDoSomethingElse.tsx';

export type WhenShapeHasChangedDoSomethingElseNodeData = {
  model: WhenShapeHasChangedDoSomethingElse;
};

type WhenShapeHasChangedDoSomethingElseNodeType = Node<WhenShapeHasChangedDoSomethingElseNodeData, 'WhenShapeHasChangedDoSomethingElse'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function WhenShapeHasChangedDoSomethingElseNode(_props: NodeProps<WhenShapeHasChangedDoSomethingElseNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} id="forward-target" />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>WhenShapeHasChangedDoSomethingElseNode</span>
    </div>
  );
}
