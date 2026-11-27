import { Handle, type Node, type NodeProps, Position } from '@xyflow/react'
import styles from './QueryBusClientNode.module.css'
import type { QueryBusResult } from './types.ts'

export type QueryBusClientNodeData = {
  onGetColor: () => void
  onGetShape: () => void
  disabled: boolean
  lastResult: QueryBusResult | null
}

type QueryBusClientNodeType = Node<QueryBusClientNodeData, 'QueryBusClient'>

export function QueryBusClientNode({ data }: NodeProps<QueryBusClientNodeType>) {
  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>CLIENT</span>
      <span className={styles.name}>dispatch(query)</span>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={data.onGetColor}
          disabled={data.disabled}
        >
          Get color
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={data.onGetShape}
          disabled={data.disabled}
        >
          Get shape
        </button>
      </div>
      <div className={styles.result}>
        <span className={styles.resultLabel}>Result:</span>
        {data.lastResult ? (
          <span className={styles.resultValue}>
            {data.lastResult.label}={data.lastResult.value}
          </span>
        ) : (
          <span className={styles.resultValue}>No result</span>
        )}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
