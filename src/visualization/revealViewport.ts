import type { Rect, Viewport } from "@xyflow/react";

const HORIZONTAL_MARGIN = 24;
const VERTICAL_MARGIN = 180;
const FIT_PADDING = 48;

export interface PaneSize {
	readonly width: number;
	readonly height: number;
}

interface RevealRequest {
	readonly bounds: Rect;
	readonly viewport: Viewport;
	readonly pane: PaneSize;
	readonly minimumZoom: number;
}

interface AxisSpan {
	readonly start: number;
	readonly length: number;
}

export function findRevealViewport({
	bounds,
	viewport,
	pane,
	minimumZoom,
}: RevealRequest): Viewport | undefined {
	const horizontal = { start: bounds.x, length: bounds.width };
	const vertical = { start: bounds.y, length: bounds.height };
	if (
		isVisible(project(horizontal, viewport.x, viewport.zoom), pane.width) &&
		isVisible(project(vertical, viewport.y, viewport.zoom), pane.height)
	) {
		return undefined;
	}
	const zoom = findFittingZoom(bounds, viewport.zoom, pane, minimumZoom);
	const centered = zoomAroundCenter(viewport, pane, zoom);
	return {
		x:
			centered.x +
			findShift(
				project(horizontal, centered.x, zoom),
				pane.width,
				HORIZONTAL_MARGIN,
			),
		y:
			centered.y +
			findShift(
				project(vertical, centered.y, zoom),
				pane.height,
				VERTICAL_MARGIN,
			),
		zoom,
	};
}

function project(span: AxisSpan, offset: number, zoom: number): AxisSpan {
	return { start: offset + span.start * zoom, length: span.length * zoom };
}

function isVisible({ start, length }: AxisSpan, paneLength: number): boolean {
	return start >= 0 && start + length <= paneLength;
}

function findFittingZoom(
	bounds: Rect,
	currentZoom: number,
	pane: PaneSize,
	minimumZoom: number,
): number {
	if (
		bounds.width * currentZoom <= pane.width &&
		bounds.height * currentZoom <= pane.height
	) {
		return currentZoom;
	}
	const fittingZoom = Math.min(
		currentZoom,
		(pane.width - 2 * FIT_PADDING) / bounds.width,
		(pane.height - 2 * FIT_PADDING) / bounds.height,
	);
	return Math.max(minimumZoom, fittingZoom);
}

function zoomAroundCenter(
	viewport: Viewport,
	pane: PaneSize,
	zoom: number,
): Viewport {
	const ratio = zoom / viewport.zoom;
	const centerX = pane.width / 2;
	const centerY = pane.height / 2;
	return {
		x: centerX - (centerX - viewport.x) * ratio,
		y: centerY - (centerY - viewport.y) * ratio,
		zoom,
	};
}

function findShift(
	span: AxisSpan,
	paneLength: number,
	preferredMargin: number,
): number {
	if (isVisible(span, paneLength)) {
		return 0;
	}
	const margin = Math.min(preferredMargin, (paneLength - span.length) / 2);
	const lastStart = paneLength - margin - span.length;
	return Math.min(Math.max(span.start, margin), lastStart) - span.start;
}
