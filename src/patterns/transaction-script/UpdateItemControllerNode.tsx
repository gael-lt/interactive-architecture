import { Handle, Position } from '@xyflow/react'
import styles from './UpdateItemControllerNode.module.css'

export function UpdateItemControllerNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>CONTROLLER</span>
      <span className={styles.name}>UpdateItemController</span>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
