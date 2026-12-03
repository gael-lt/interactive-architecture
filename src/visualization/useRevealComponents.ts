import {
	type OnMove,
	type Rect,
	useReactFlow,
	useStore,
	useStoreApi,
} from "@xyflow/react";
import { type TransitionEvent, useLayoutEffect, useState } from "react";
import { findRevealViewport } from "./revealViewport.ts";

const VIEWPORT_CLASS = "react-flow__viewport";

interface ComponentReveal {
	readonly revealing: boolean;
	readonly onMoveStart: OnMove;
	readonly onRevealSettled: (event: TransitionEvent<HTMLElement>) => void;
}

function coversSameArea(first: Rect, second: Rect): boolean {
	return (
		first.x === second.x &&
		first.y === second.y &&
		first.width === second.width &&
		first.height === second.height
	);
}

export function useRevealComponents(
	componentIds: readonly string[],
): ComponentReveal {
	const { getNodesBounds, getViewport, setViewport } = useReactFlow();
	const store = useStoreApi();
	const bounds = useStore(
		() => getNodesBounds([...componentIds]),
		coversSameArea,
	);
	const [revealing, setRevealing] = useState(false);

	useLayoutEffect(() => {
		if (componentIds.length === 0) {
			return;
		}
		const { width, height, minZoom } = store.getState();
		const target = findRevealViewport({
			bounds,
			viewport: getViewport(),
			pane: { width, height },
			minimumZoom: minZoom,
		});
		if (!target) {
			return;
		}
		setRevealing(true);
		void setViewport(target);
	}, [componentIds, bounds, getViewport, setViewport, store]);

	const onMoveStart: OnMove = (event) => {
		if (event) {
			setRevealing(false);
		}
	};

	const onRevealSettled = ({ target }: TransitionEvent<HTMLElement>) => {
		if (
			target instanceof Element &&
			target.classList.contains(VIEWPORT_CLASS)
		) {
			setRevealing(false);
		}
	};

	return { revealing, onMoveStart, onRevealSettled };
}
