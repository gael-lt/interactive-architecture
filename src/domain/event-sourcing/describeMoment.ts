export function describeMoment(lastPosition: number | undefined): string {
	return lastPosition === undefined ? "" : ` up to event ${lastPosition}`;
}
