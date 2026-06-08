import {type ReactNode, useSyncExternalStore} from 'react';
import styles from './DetailPanel.module.css';
import {ExecutionContext} from './ExecutionContext.ts';

type DetailPanelProps = {
    context: ExecutionContext;
    collapsed: boolean;
    onToggle: () => void;
    intro: ReactNode;
};

export function DetailPanel({context, collapsed, onToggle, intro}: DetailPanelProps) {
    const state = useSyncExternalStore(context.subscribe, context.getState);

    const panelClassName = collapsed
        ? `${styles.panel} ${styles.panelCollapsed}`
        : styles.panel;
    const contentClassName = collapsed
        ? `${styles.content} ${styles.contentHidden}`
        : styles.content;

    return (
        <aside
            className={panelClassName}
            aria-label={state.pausedNodeId === null ? 'About the pattern' : 'Step details'}
        >
            <button
                type="button"
                className={styles.toggle}
                onClick={onToggle}
                aria-label={collapsed ? 'Expand details panel' : 'Collapse details panel'}
            >
                {collapsed ? '◂' : '▸'}
            </button>
            <div className={contentClassName}>
                {state.pausedNodeId === null
                    ? intro
                    : state.detailedExplanation}
            </div>
        </aside>
    );
}
