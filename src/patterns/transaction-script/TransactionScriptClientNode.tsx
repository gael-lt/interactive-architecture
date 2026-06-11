import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import {useState, useEffect} from 'react';
import styles from './TransactionScriptClientNode.module.css';
import {TransactionScriptClient} from './TransactionScriptClient.tsx';
import {COLORS} from '../Color.ts';
import {SHAPES} from '../Shape.ts';

export type TransactionScriptClientNodeData = {
    model: TransactionScriptClient;
};

type TransactionScriptClientNodeType = Node<TransactionScriptClientNodeData, 'TransactionScriptClient'>;

export function TransactionScriptClientNode({data}: NodeProps<TransactionScriptClientNodeType>) {
    const [lastResult, setLastResult] = useState<{shape: string; color: string} | null>(null);
    const [confirmation, setConfirmation] = useState(false);
    const [selectedId, setSelectedId] = useState('item-1');
    const [selectedShape, setSelectedShape] = useState('square');
    const [selectedColor, setSelectedColor] = useState('cyan');

    useEffect(() => {
        if (!confirmation) return;
        const id = setTimeout(() => setConfirmation(false), 2000);
        return () => clearTimeout(id);
    }, [confirmation]);

    const handleUpdate = async () => {
        await data.model.updateItem(selectedId, selectedShape as typeof SHAPES[number], selectedColor as typeof COLORS[number]);
        setConfirmation(true);
        setLastResult(null);
    };

    const handleGetItem = async () => {
        const result = await data.model.getItem(selectedId);
        if (result) {
            setLastResult({shape: result.shape, color: result.color});
        } else {
            setLastResult({shape: 'not found', color: 'not found'});
        }
    };

    return (
        <div className={styles.node}>
            <span className={styles.typeLabel}>CLIENT</span>
            <span className={styles.name}>TransactionScriptClient</span>

            <div className={styles.selectors}>
                <label className={styles.selectLabel}>
                    Item:
                    <select
                        className={styles.select}
                        value={selectedId}
                        onChange={(e) => setSelectedId(e.target.value)}
                    >
                        <option value="item-1">item-1</option>
                        <option value="item-2">item-2</option>
                        <option value="item-3">item-3</option>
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
            </div>

            <div className={styles.actions}>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => void handleUpdate()}
                >
                    Update Shape & Color
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => void handleGetItem()}
                >
                    Get Item
                </button>
            </div>

            <div className={styles.result}>
                <span className={styles.resultLabel}>Result:</span>
                <span className={styles.resultValue}>
                    {lastResult !== null
                        ? (lastResult.shape === 'not found' ? 'Not found' : `${lastResult.shape} / ${lastResult.color}`)
                        : 'No result'
                    }
                </span>
            </div>

            {confirmation && (
                <div className={styles.confirmation}>
                    <span className={styles.confirmationValue}>Updated ✓</span>
                </div>
            )}

            <Handle type="source" position={Position.Right}/>
        </div>
    );
}
