import { Handle, type Node, type NodeProps, Position } from '@xyflow/react'
import styles from './EventBusClientNode.module.css'

export type EventBusClientNodeData = {
  onShapeHasChanged: () => void
  onColorHasChanged: () => void
  disabled: boolean
}

type EventBusClientNodeType = Node<EventBusClientNodeData, 'EventBusClient'>

export function EventBusClientNode({ data }: NodeProps<EventBusClientNodeType>) {
  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>PUBLISHER</span>
      <span className={styles.name}>publish(event)</span>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={data.onShapeHasChanged}
          disabled={data.disabled}
        >
          Shape has changed
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={data.onColorHasChanged}
          disabled={data.disabled}
        >
          Color has changed
        </button>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
