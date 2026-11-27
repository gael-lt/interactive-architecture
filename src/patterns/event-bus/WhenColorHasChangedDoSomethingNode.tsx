import { Handle, Position } from '@xyflow/react'
import styles from './WhenColorHasChangedDoSomethingNode.module.css'

export function WhenColorHasChangedDoSomethingNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>SUBSCRIBER</span>
      <span className={styles.name}>WhenColorHasChangedDoSomething</span>
    </div>
  )
}
