import {useEffect, useState, useSyncExternalStore, type ReactNode} from 'react';
import {useReactFlow, useStore} from '@xyflow/react';
import styles from './ExplainTooltip.module.css';
import {ExecutionContext} from './ExecutionContext.ts';

type ExplainTooltipProps = {
    context: ExecutionContext;
};

type TooltipSnapshot = {
    nodeId: string;
    content: ReactNode;
    isLast: boolean;
};

export function ExplainTooltip({context}: ExplainTooltipProps) {
    const state = useSyncExternalStore(context.subscribe, context.getState);
    const reactFlow = useReactFlow();
    const transform = useStore(store => store.transform);
    const [snapshot, setSnapshot] = useState<TooltipSnapshot | null>(null);
    const [hasAppeared, setHasAppeared] = useState(false);
    const [trackedPausedNodeId, setTrackedPausedNodeId] = useState<string | null>(null);

    if (state.pausedNodeId !== trackedPausedNodeId) {
        setTrackedPausedNodeId(state.pausedNodeId);
        if (state.pausedNodeId !== null) {
            setSnapshot({
                nodeId: state.pausedNodeId,
                content: state.tooltip,
                isLast: state.isLast,
            });
            setHasAppeared(false);
        }
    }

    useEffect(() => {
        if (snapshot === null) {
            return;
        }
        const id = requestAnimationFrame(() => setHasAppeared(true));
        return () => cancelAnimationFrame(id);
    }, [snapshot]);

    if (snapshot === null) {
        return null;
    }

    const node = reactFlow.getNode(snapshot.nodeId);
    if (node === undefined) {
        return null;
    }

    const width = node.measured?.width ?? node.width ?? 0;
    const [panX, panY, zoom] = transform;
    const screenX = panX + (node.position.x + width / 2) * zoom;
    const screenY = panY + node.position.y * zoom;
    const isVisible = hasAppeared && state.pausedNodeId !== null;
    const scale = isVisible ? 1 : 0.6;

    return (
        <div
            className={`${styles.tooltip} ${isVisible ? styles.visible : styles.hidden}`}
            style={{transform: `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, calc(-100% - 16px)) scale(${scale})`}}
            onTransitionEnd={event => {
                if (event.propertyName === 'opacity' && !isVisible) {
                    setSnapshot(null);
                }
            }}
        >
            <span>{snapshot.content}</span>
            <button
                type="button"
                className={styles.button}
                onClick={() => context.resume()}
            >
                {snapshot.isLast ? 'End' : <>Next &rarr;</>}
            </button>
            <span className={styles.arrow} aria-hidden="true" />
        </div>
    );
}
