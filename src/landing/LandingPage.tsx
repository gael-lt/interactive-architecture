import { Link } from "react-router-dom";
import { findPatternsByTrack } from "../patterns/registry.ts";
import { EventStormingBoard } from "./EventStormingBoard.tsx";
import { InterpretationNotice } from "./InterpretationNotice.tsx";
import styles from "./LandingPage.module.css";

const PATTERNS_SECTION_ID = "patterns";
const journeyStages = findPatternsByTrack("journey");
const standalonePatterns = findPatternsByTrack("patterns");
const [firstStage] = journeyStages;

function Concept() {
	return (
		<section className={styles.section}>
			<h2 className={styles.headline}>
				Follow real code through an architecture, one step at a time
			</h2>
			<p className={styles.body}>
				Every diagram here runs real TypeScript in your browser. Start an
				action, then press Next to see which component acts, what it decides,
				and where the information goes.
			</p>
			<div className={styles.actions}>
				<Link className={styles.primaryAction} to={firstStage.path}>
					Start the journey
				</Link>
				<a className={styles.secondaryAction} href={`#${PATTERNS_SECTION_ID}`}>
					Browse the patterns
				</a>
			</div>
		</section>
	);
}

function Scenario() {
	return (
		<section className={styles.section}>
			<h2 className={styles.heading}>The scenario: a small coffee shop</h2>
			<p className={styles.body}>
				A customer orders one or more drinks at the counter. A barista prepares
				the order and marks it as ready. The customer is notified, sees their
				name on the pickup screen, and picks up the order.
			</p>
			<EventStormingBoard />
		</section>
	);
}

function Journey() {
	return (
		<section className={styles.section}>
			<h2 className={styles.heading}>
				The journey: one coffee shop, nine stages
			</h2>
			<p className={styles.body}>
				The shop keeps the same actions from start to finish. Only the
				architecture changes. Each stage adds one pattern to fix a problem you
				can see in the stage before.
			</p>
			<div className={styles.stageColumns} aria-hidden="true">
				<span>Pattern added</span>
				<span>What it improves</span>
			</div>
			<ol className={styles.stages}>
				{journeyStages.map(({ id, path, label, summary }) => (
					<li key={id}>
						<Link className={styles.stage} to={path}>
							<span className={styles.name}>{label}</span>
							<span>{summary}</span>
						</Link>
					</li>
				))}
			</ol>
		</section>
	);
}

function Patterns() {
	return (
		<section id={PATTERNS_SECTION_ID} className={styles.section}>
			<h2 className={styles.heading}>The patterns: each one on its own</h2>
			<p className={styles.body}>
				These pages leave the coffee shop out. They use a single item with a
				shape and a color, so you see only how the pattern works. Go there when
				a stage of the journey moves too fast.
			</p>
			<ul className={styles.patterns}>
				{standalonePatterns.map(({ id, path, label, summary }) => (
					<li key={id}>
						<Link className={styles.pattern} to={path}>
							<span className={styles.name}>{label}</span>
							<span>{summary}</span>
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}

export function LandingPage() {
	return (
		<main className={styles.page}>
			<div className={styles.content}>
				<Concept />
				<Scenario />
				<InterpretationNotice />
				<Journey />
				<Patterns />
			</div>
		</main>
	);
}
