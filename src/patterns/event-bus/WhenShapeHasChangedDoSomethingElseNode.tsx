import { Handle, Position } from '@xyflow/react'
import styles from './WhenShapeHasChangedDoSomethingElseNode.module.css'

export function WhenShapeHasChangedDoSomethingElseNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>SUBSCRIBER</span>
      <span className={styles.name}>WhenShapeHasChangedDoSomethingElse</span>
    </div>
  )
}
