import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './WhenColorHasChangedDoSomethingNode.module.css';
import {WhenColorHasChangedDoSomething} from './WhenColorHasChangedDoSomething.tsx';

export type WhenColorHasChangedDoSomethingNodeData = {
  model: WhenColorHasChangedDoSomething;
};

type WhenColorHasChangedDoSomethingNodeType = Node<WhenColorHasChangedDoSomethingNodeData, 'WhenColorHasChangedDoSomething'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function WhenColorHasChangedDoSomethingNode(_props: NodeProps<WhenColorHasChangedDoSomethingNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} id="forward-target" />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>WhenColorHasChangedDoSomethingNode</span>
    </div>
  );
}
