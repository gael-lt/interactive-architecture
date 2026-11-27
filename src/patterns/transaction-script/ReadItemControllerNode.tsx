import { Handle, Position } from '@xyflow/react'
import styles from './ReadItemControllerNode.module.css'

export function ReadItemControllerNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>CONTROLLER</span>
      <span className={styles.name}>ReadItemController</span>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
