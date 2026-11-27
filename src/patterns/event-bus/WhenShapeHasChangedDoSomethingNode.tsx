import { Handle, Position } from '@xyflow/react'
import styles from './WhenShapeHasChangedDoSomethingNode.module.css'

export function WhenShapeHasChangedDoSomethingNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>SUBSCRIBER</span>
      <span className={styles.name}>WhenShapeHasChangedDoSomething</span>
    </div>
  )
}
