import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './ReadItemControllerNode.module.css';
import {ReadItemController} from './ReadItemController.tsx';

export type ReadItemControllerNodeData = {
    model: ReadItemController;
};

type ReadItemControllerNodeType = Node<ReadItemControllerNodeData, 'ReadItemController'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ReadItemControllerNode(_props: NodeProps<ReadItemControllerNodeType>) {
    return (
        <div className={styles.node}>
            <Handle type="target" position={Position.Left}/>
            <span className={styles.typeLabel}>CONTROLLER</span>
            <span className={styles.name}>ReadItemController</span>
            <Handle type="source" position={Position.Right}/>
        </div>
    );
}
