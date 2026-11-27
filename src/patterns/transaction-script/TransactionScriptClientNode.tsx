import { Handle, type Node, type NodeProps, Position } from '@xyflow/react'
import { useState } from 'react'
import { ColorPicker } from '../../components/ColorPicker.tsx'
import { ShapePicker } from '../../components/ShapePicker.tsx'
import type { Color } from '../../domain/shared/Color.ts'
import type { Shape } from '../../domain/shared/Shape.ts'
import styles from './TransactionScriptClientNode.module.css'
import type { TransactionScriptResult } from './types.ts'

export type TransactionScriptClientNodeData = {
  onUpdate: (id: string, shape: Shape, color: Color) => void
  onRead: (id: string) => void
  disabled: boolean
  lastResult: TransactionScriptResult | null
}

type TransactionScriptClientNodeType = Node<
  TransactionScriptClientNodeData,
  'TransactionScriptClient'
>

const ITEM_IDS = ['item-1', 'item-2', 'item-3'] as const

export function TransactionScriptClientNode({
  data,
}: NodeProps<TransactionScriptClientNodeType>) {
  const [updateItemId, setUpdateItemId] = useState('item-1')
  const [selectedShape, setSelectedShape] = useState<Shape>('square')
  const [selectedColor, setSelectedColor] = useState<Color>('teal')
  const [readItemId, setReadItemId] = useState('item-1')

  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>CLIENT</span>
      <span className={styles.name}>TransactionScriptClient</span>

      <div className={styles.section}>
        <span className={styles.sectionLabel}>Update Item</span>
        <label className={styles.selectLabel}>
          Item:
          <select
            className={styles.select}
            aria-label="Update item"
            value={updateItemId}
            onChange={(event) => setUpdateItemId(event.target.value)}
            disabled={data.disabled}
          >
            {ITEM_IDS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className={styles.selectLabel}>
          Shape:
          <ShapePicker
            value={selectedShape}
            onChange={setSelectedShape}
            disabled={data.disabled}
          />
        </label>
        <label className={styles.selectLabel}>
          Color:
          <ColorPicker
            value={selectedColor}
            onChange={setSelectedColor}
            disabled={data.disabled}
          />
        </label>
        <button
          type="button"
          className={styles.button}
          onClick={() => data.onUpdate(updateItemId, selectedShape, selectedColor)}
          disabled={data.disabled}
        >
          Update Shape & Color
        </button>
      </div>

      <div className={styles.section}>
        <span className={styles.sectionLabel}>Read Item</span>
        <label className={styles.selectLabel}>
          Item:
          <select
            className={styles.select}
            aria-label="Read item"
            value={readItemId}
            onChange={(event) => setReadItemId(event.target.value)}
            disabled={data.disabled}
          >
            {ITEM_IDS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <button
          type="button"
          className={styles.button}
          onClick={() => data.onRead(readItemId)}
          disabled={data.disabled}
        >
          Get Item
        </button>
        <div className={styles.result}>
          <span className={styles.resultLabel}>Result:</span>
          <span className={styles.resultValue}>{formatResult(data.lastResult)}</span>
        </div>
      </div>

      <Handle type="source" position={Position.Right} />
    </div>
  )
}

function formatResult(result: TransactionScriptResult | null): string {
  if (!result) {
    return 'No result'
  }
  if (result.status === 'not-found') {
    return 'Not found'
  }
  return `${result.item.shape} / ${result.item.color}`
}
