import { Handle, Position } from '@xyflow/react'
import styles from './GetItemShapeHandlerNode.module.css'

export function GetItemShapeHandlerNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>GetItemShapeHandler</span>
    </div>
  )
}
