import { Handle, Position } from '@xyflow/react'
import styles from './ChangeColorHandlerNode.module.css'

export function ChangeColorHandlerNode() {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>ChangeColorHandler</span>
    </div>
  )
}
