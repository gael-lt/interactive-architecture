import { type TransitionEvent, useState } from "react";

const TRAVEL_PROPERTY = "translate";

interface AnchorTravel {
	readonly traveling: boolean;
	readonly onTravelSettled: (event: TransitionEvent<HTMLElement>) => void;
}

/**
 * Reports whether the tooltip is moving between two anchors.
 *
 * The flag flips during render (not in an effect) so the travel transition
 * and the new position land in the same commit; otherwise the browser would
 * apply the new position before the transition exists and the tooltip would
 * snap. It clears once the position transition ends, which keeps panning and
 * zooming tracked 1:1 the rest of the time.
 */
export function useAnchorTravel(anchorId: string): AnchorTravel {
	const [settledAnchorId, setSettledAnchorId] = useState(anchorId);
	const [traveling, setTraveling] = useState(false);

	if (anchorId !== settledAnchorId) {
		setSettledAnchorId(anchorId);
		setTraveling(true);
	}

	const onTravelSettled = (event: TransitionEvent<HTMLElement>) => {
		if (event.target !== event.currentTarget) {
			return;
		}
		if (event.propertyName !== TRAVEL_PROPERTY) {
			return;
		}
		setTraveling(false);
	};

	return { traveling, onTravelSettled };
}
