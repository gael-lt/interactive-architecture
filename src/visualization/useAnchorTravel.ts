import { type TransitionEvent, useState } from "react";

const TRAVEL_PROPERTY = "translate";

interface AnchorTravel {
	readonly traveling: boolean;
	readonly onTravelSettled: (event: TransitionEvent<HTMLElement>) => void;
}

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
