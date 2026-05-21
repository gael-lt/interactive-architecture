import { getBezierPath, type EdgeProps, type Edge } from '@xyflow/react';
import { ACCENT_COLORS, type AccentName } from './terminalTypes';

export type TerminalEdgeData = {
  accent: AccentName;
  active: boolean;
};

type TerminalEdgeType = Edge<TerminalEdgeData, 'terminal'>;

export function TerminalEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<TerminalEdgeType>) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const active = data?.active ?? false;
  const color = ACCENT_COLORS[data?.accent ?? 'cyan'];
  const filterId = `glow-${id}`;

  return (
    <>
      {active && (
        <defs>
          <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}
      <path
        d={edgePath}
        stroke={color}
        strokeWidth={active ? 1.5 : 1}
        strokeDasharray={active ? undefined : '5,4'}
        strokeOpacity={active ? 1 : 0.5}
        fill="none"
        filter={active ? `url(#${filterId})` : undefined}
      />
    </>
  );
}
