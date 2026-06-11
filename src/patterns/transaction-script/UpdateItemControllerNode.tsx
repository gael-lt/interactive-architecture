import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './UpdateItemControllerNode.module.css';
import {UpdateItemController} from './UpdateItemController.tsx';

export type UpdateItemControllerNodeData = {
    model: UpdateItemController;
};

type UpdateItemControllerNodeType = Node<UpdateItemControllerNodeData, 'UpdateItemController'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function UpdateItemControllerNode(_props: NodeProps<UpdateItemControllerNodeType>) {
    return (
        <div className={styles.node}>
            <Handle type="target" position={Position.Left}/>
            <span className={styles.typeLabel}>CONTROLLER</span>
            <span className={styles.name}>UpdateItemController</span>
            <Handle type="source" position={Position.Right}/>
        </div>
    );
}
