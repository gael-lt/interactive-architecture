import { Handle, Position } from '@xyflow/react'
import styles from './ChangeShapeHandlerNode.module.css'

export function ChangeShapeHandlerNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>ChangeShapeHandler</span>
    </div>
  )
}
