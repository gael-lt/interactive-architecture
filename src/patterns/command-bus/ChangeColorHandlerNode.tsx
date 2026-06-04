import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './ChangeColorHandlerNode.module.css';
import {ChangeColorHandler} from './ChangeColorHandler.tsx';

export type ChangeColorHandlerNodeData = {
  handler: ChangeColorHandler;
};

type ChangeColorHandlerNodeType = Node<ChangeColorHandlerNodeData, 'changeColorHandler'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ChangeColorHandlerNode(_props: NodeProps<ChangeColorHandlerNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>ChangeColorHandler</span>
    </div>
  );
}
