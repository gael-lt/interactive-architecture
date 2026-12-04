import styles from "./InterpretationNotice.module.css";
import pageStyles from "./LandingPage.module.css";

interface ImplementationChoice {
	readonly topic: string;
	readonly here: string;
	readonly elsewhere: string;
}

const choices: readonly ImplementationChoice[] = [
	{
		topic: "Refusing a change",
		here: "The order returns a refusal with its reason.",
		elsewhere: "The order throws an exception.",
	},
	{
		topic: "Publishing events",
		here: "A middleware publishes them after the commit.",
		elsewhere: "The repository publishes them, or an outbox stores them first.",
	},
	{
		topic: "Storing read models",
		here: "They are tables in the same database.",
		elsewhere: "They live in a separate database or a search engine.",
	},
];

export function InterpretationNotice() {
	return (
		<section className={`${pageStyles.section} ${styles.notice}`}>
			<h2 className={pageStyles.heading}>
				This is one interpretation, not the only one
			</h2>
			<p className={pageStyles.body}>
				There is no single correct way to implement these patterns. The code
				here reflects choices, made to keep each step small and readable. Other
				teams, books and frameworks choose differently, for good reasons.
			</p>
			<p className={pageStyles.body}>
				The differences below are only examples. There are many others.
			</p>
			<table className={styles.choices}>
				<thead>
					<tr>
						<th scope="col">Choice</th>
						<th scope="col">In this app</th>
						<th scope="col">You may also see</th>
					</tr>
				</thead>
				<tbody>
					{choices.map(({ topic, here, elsewhere }) => (
						<tr key={topic}>
							<th scope="row">{topic}</th>
							<td>{here}</td>
							<td>{elsewhere}</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	);
}
