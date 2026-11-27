import { Handle, type Node, type NodeProps, Position } from '@xyflow/react'
import styles from './CommandBusClientNode.module.css'

export type CommandBusClientNodeData = {
  onChangeShape: () => void
  onChangeColor: () => void
  disabled: boolean
}

type CommandBusClientNodeType = Node<CommandBusClientNodeData, 'CommandBusClient'>

export function CommandBusClientNode({ data }: NodeProps<CommandBusClientNodeType>) {
  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>CLIENT</span>
      <span className={styles.name}>dispatch(command)</span>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={data.onChangeShape}
          disabled={data.disabled}
        >
          Change shape
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={data.onChangeColor}
          disabled={data.disabled}
        >
          Change color
        </button>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
