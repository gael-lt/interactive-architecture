import type { Event } from "../../domain/event-bus/Event.ts";
import styles from "./EventTable.module.css";

const PROPERTY_BOUNDARY = /(?<=,)(?="\w+":)/;

interface EventTableProps {
	readonly caption: string;
	readonly className: string | undefined;
	readonly events: readonly Event[];
}

export function EventTable({ caption, className, events }: EventTableProps) {
	const rows = events.map((event, index) => ({ id: index + 1, event }));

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
				{rows.map(({ id, event }) => (
					<tr key={id}>
						<td>{id}</td>
						<td>{event.type}</td>
						<td>
							{serializeData(event)
								.split(PROPERTY_BOUNDARY)
								.map((property) => (
									<span key={property} className={styles.property}>
										{property}
									</span>
								))}
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
}

function serializeData({ type: _type, ...data }: Event): string {
	return JSON.stringify(data);
}
