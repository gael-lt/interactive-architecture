import { Handle, Position } from '@xyflow/react'
import styles from './GetItemColorHandlerNode.module.css'

export function GetItemColorHandlerNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>GetItemColorHandler</span>
    </div>
  )
}
