import type { ReactNode } from "react";
import { emphasize, type Vocabulary } from "./emphasis.tsx";
import styles from "./PatternIntro.module.css";
import type { PatternSource } from "./patternSources.ts";

interface TradeOffsProps {
	readonly vocabulary: Vocabulary;
	readonly gains: readonly string[];
	readonly losses: readonly string[];
	readonly useWhen: readonly string[];
	readonly avoidWhen: readonly string[];
	readonly sources: readonly PatternSource[];
}

export function TradeOffs({
	vocabulary,
	gains,
	losses,
	useWhen,
	avoidWhen,
	sources,
}: TradeOffsProps) {
	return (
		<>
			<Section title="What you gain">
				<Points vocabulary={vocabulary} points={gains} />
			</Section>
			<Section title="What you lose">
				<Points vocabulary={vocabulary} points={losses} />
			</Section>
			<Section title="Use it when">
				<Points vocabulary={vocabulary} points={useWhen} />
			</Section>
			<Section title="Avoid it when">
				<Points vocabulary={vocabulary} points={avoidWhen} />
			</Section>
			<Section title="Sources">
				<Sources sources={sources} />
			</Section>
		</>
	);
}

function Section({
	title,
	children,
}: {
	readonly title: string;
	readonly children: ReactNode;
}) {
	return (
		<section className={styles.section}>
			<h3 className={styles.sectionTitle}>{title}</h3>
			{children}
		</section>
	);
}

function Points({
	vocabulary,
	points,
}: {
	readonly vocabulary: Vocabulary;
	readonly points: readonly string[];
}) {
	return (
		<ul className={styles.points}>
			{points.map((point) => (
				<li key={point}>{emphasize(point, vocabulary)}</li>
			))}
		</ul>
	);
}

function Sources({ sources }: { readonly sources: readonly PatternSource[] }) {
	return (
		<ul className={styles.points}>
			{sources.map(({ title, author, url, lesson }) => (
				<li key={url}>
					<a
						className={styles.link}
						href={url}
						target="_blank"
						rel="noreferrer"
					>
						{title}
					</a>
					, {author}. {lesson}
				</li>
			))}
		</ul>
	);
}
