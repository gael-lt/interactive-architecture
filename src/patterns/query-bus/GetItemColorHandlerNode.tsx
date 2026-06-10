import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './GetItemColorHandlerNode.module.css';
import {GetItemColorHandler} from './GetItemColorHandler.tsx';

export type GetItemColorHandlerNodeData = {
  model: GetItemColorHandler;
};

type GetItemColorHandlerNodeType = Node<GetItemColorHandlerNodeData, 'GetItemColorHandler'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function GetItemColorHandlerNode(_props: NodeProps<GetItemColorHandlerNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} id="forward-target" />
      <Handle type="source" position={Position.Left} id="backward-source" />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>GetItemColorHandler</span>
    </div>
  );
}
