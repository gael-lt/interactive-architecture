import {useSyncExternalStore} from 'react';
import {useReactFlow, useStore} from '@xyflow/react';
import styles from './ExplainTooltip.module.css';
import {ExecutionContext} from './ExecutionContext.ts';

type ExplainTooltipProps = {
    context: ExecutionContext;
};

export function ExplainTooltip({context}: ExplainTooltipProps) {
    const state = useSyncExternalStore(context.subscribe, context.getState);
    const reactFlow = useReactFlow();
    const transform = useStore(store => store.transform);

    if (state.pausedNodeId === null) {
        return null;
    }

    const node = reactFlow.getNode(state.pausedNodeId);
    if (node === undefined) {
        return null;
    }

    const width = node.measured?.width ?? node.width ?? 0;
    const [panX, panY, zoom] = transform;
    const screenX = panX + (node.position.x + width / 2) * zoom;
    const screenY = panY + node.position.y * zoom;

    return (
        <div
            className={styles.tooltip}
            style={{transform: `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, calc(-100% - 16px))`}}
        >
            <span>{state.text}</span>
            <button
                type="button"
                className={styles.button}
                onClick={() => context.resume()}
            >
                {state.isLast ? 'End' : <>Next &rarr;</>}
            </button>
            <span className={styles.arrow} aria-hidden="true" />
        </div>
    );
}
