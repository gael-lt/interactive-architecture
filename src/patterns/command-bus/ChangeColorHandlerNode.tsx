import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './ChangeColorHandlerNode.module.css';
import {ChangeColorHandler} from './ChangeColorHandler.tsx';

export type ChangeColorHandlerNodeData = {
  model: ChangeColorHandler;
};

type ChangeColorHandlerNodeType = Node<ChangeColorHandlerNodeData, 'ChangeColorHandler'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ChangeColorHandlerNode(_props: NodeProps<ChangeColorHandlerNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} id="forward-target" />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>ChangeColorHandler</span>
    </div>
  );
}
