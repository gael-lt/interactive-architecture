import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import {useState} from 'react';
import styles from './TransactionScriptClientNode.module.css';
import {TransactionScriptClient} from './TransactionScriptClient.tsx';
import {COLORS} from '../Color.ts';
import {SHAPES} from '../Shape.ts';

export type TransactionScriptClientNodeData = {
    model: TransactionScriptClient;
};

type TransactionScriptClientNodeType = Node<TransactionScriptClientNodeData, 'TransactionScriptClient'>;

const ITEMS = ['item-1', 'item-2', 'item-3'] as const;

export function TransactionScriptClientNode({data}: NodeProps<TransactionScriptClientNodeType>) {
    const [lastResult, setLastResult] = useState<{shape: string; color: string} | null>(null);
    const [updateItemId, setUpdateItemId] = useState('item-1');
    const [selectedShape, setSelectedShape] = useState('square');
    const [selectedColor, setSelectedColor] = useState('cyan');
    const [readItemId, setReadItemId] = useState('item-1');

    const handleUpdate = async () => {
        await data.model.updateItem(
            updateItemId,
            selectedShape as typeof SHAPES[number],
            selectedColor as typeof COLORS[number],
        );
        setLastResult(null);
    };

    const handleGetItem = async () => {
        const result = await data.model.getItem(readItemId);
        if (result) {
            setLastResult({shape: result.shape, color: result.color});
        } else {
            setLastResult({shape: 'not found', color: 'not found'});
        }
    };

    const renderItemOptions = () =>
        ITEMS.map((item) => (
            <option key={item} value={item}>{item}</option>
        ));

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
                        value={updateItemId}
                        onChange={(e) => setUpdateItemId(e.target.value)}
                    >
                        {renderItemOptions()}
                    </select>
                </label>

                <label className={styles.selectLabel}>
                    Shape:
                    <select
                        className={styles.select}
                        value={selectedShape}
                        onChange={(e) => setSelectedShape(e.target.value)}
                    >
                        {SHAPES.map((shape) => (
                            <option key={shape} value={shape}>{shape}</option>
                        ))}
                    </select>
                </label>

                <label className={styles.selectLabel}>
                    Color:
                    <select
                        className={styles.select}
                        value={selectedColor}
                        onChange={(e) => setSelectedColor(e.target.value)}
                    >
                        {COLORS.map((color) => (
                            <option key={color} value={color}>{color}</option>
                        ))}
                    </select>
                </label>

                <button
                    type="button"
                    className={styles.button}
                    onClick={() => void handleUpdate()}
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
                        value={readItemId}
                        onChange={(e) => setReadItemId(e.target.value)}
                    >
                        {renderItemOptions()}
                    </select>
                </label>

                <button
                    type="button"
                    className={styles.button}
                    onClick={() => void handleGetItem()}
                >
                    Get Item
                </button>

                <div className={styles.result}>
                    <span className={styles.resultLabel}>Result:</span>
                    <span className={styles.resultValue}>
                        {lastResult !== null
                            ? (lastResult.shape === 'not found' ? 'Not found' : `${lastResult.shape} / ${lastResult.color}`)
                            : 'No result'
                        }
                    </span>
                </div>
            </div>

            <Handle type="source" position={Position.Right}/>
        </div>
    );
}
