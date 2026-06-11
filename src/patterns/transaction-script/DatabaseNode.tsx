import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import {useEffect, useState} from 'react';
import styles from './DatabaseNode.module.css';
import {Database} from './Database.tsx';

export type DatabaseNodeData = {
    model: Database;
};

type DatabaseNodeType = Node<DatabaseNodeData, 'Database'>;

export function DatabaseNode({data}: NodeProps<DatabaseNodeType>) {
    const [, setTick] = useState(0);

    useEffect(() => {
        const itemsChanged = () => {
            setTick((t) => t + 1);
        };
        return data.model.subscribe(itemsChanged);
    }, [data.model]);

    const items = data.model.getAllItems();

    return (
        <div className={styles.node}>
            <div className={styles.cylinderSection}>
                <Handle type="target" position={Position.Left} style={{left: 8}}/>
                <svg
                    className={styles.cylinder}
                    viewBox="0 0 200 80"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path d="M 20 4 A 12 36 0 0 0 20 76" className={styles.cap} />
                    <line x1="20" y1="4" x2="180" y2="4" className={styles.side} />
                    <line x1="20" y1="76" x2="180" y2="76" className={styles.side} />
                    <ellipse cx="180" cy="40" rx="12" ry="36" className={styles.cap} />
                </svg>
                <div className={styles.label}>
                    <span className={styles.typeLabel}>DATABASE</span>
                    <span className={styles.name}>Database</span>
                </div>
            </div>
            <div className={styles.tableSection}>
                {items.length > 0 ? (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Shape</th>
                                <th>Color</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>
                                    <td>{item.shape}</td>
                                    <td style={{color: `var(--${item.color})`}}>{item.color}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <span className={styles.emptyLabel}>No items</span>
                )}
            </div>
        </div>
    );
}
