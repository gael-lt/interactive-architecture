import type { Event } from "../../domain/event-bus/Event.ts";
import { TableRow } from "../TableRow.tsx";
import styles from "./EventTable.module.css";

const PROPERTY_BOUNDARY = /(?<=,)(?="\w+":)/;

interface EventTableProps {
	readonly caption: string;
	readonly className: string | undefined;
	readonly events: readonly Event[];
	readonly previousEvents: readonly Event[] | undefined;
}

export function EventTable({
	caption,
	className,
	events,
	previousEvents,
}: EventTableProps) {
	const rows = numberEvents(events);
	const previousRows = previousEvents && numberEvents(previousEvents);

	return (
		<table className={className}>
			<caption>{caption}</caption>
			<thead>
				<tr>
					<th>ID</th>
					<th>Event</th>
					<th>Event data</th>
				</tr>
			</thead>
			<tbody>
				{rows.map((row) => (
					<TableRow key={row.id} row={row} previousRows={previousRows}>
						<td>{row.id}</td>
						<td>{row.event.type}</td>
						<td>
							{serializeData(row.event)
								.split(PROPERTY_BOUNDARY)
								.map((property) => (
									<span key={property} className={styles.property}>
										{property}
									</span>
								))}
						</td>
					</TableRow>
				))}
			</tbody>
		</table>
	);
}

function numberEvents(events: readonly Event[]) {
	return events.map((event, index) => ({ id: index + 1, event }));
}

function serializeData({ type: _type, ...data }: Event): string {
	return JSON.stringify(data);
}
