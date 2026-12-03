import { Link, Outlet, useLocation } from "react-router-dom";
import {
	findPatternByPath,
	type PatternTrack,
	patternRegistry,
} from "../patterns/registry.ts";
import styles from "./Layout.module.css";
import { ThemeToggle } from "./ThemeToggle.tsx";

interface Track {
	readonly id: PatternTrack;
	readonly label: string;
}

const tracks: readonly Track[] = [
	{ id: "journey", label: "Journey" },
	{ id: "patterns", label: "Patterns" },
];

function getPageTitle(pathname: string): string {
	return findPatternByPath(pathname)?.title ?? "Architecture Patterns";
}

export function LogoMark() {
	return (
		<svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true">
			<path className={styles.logoInk} d="M4 4H24V24H17V35H25V41H11V24H4Z" />
			<path
				className={styles.logoClickedNode}
				d="M28 25H54V40.84L34.26 34.26L39.84 51H28Z"
			/>
			<path className={styles.logoInk} d="M39 39L63 47L52.5 52.5L47 63Z" />
		</svg>
	);
}

function TrackNavigation({
	track,
	currentPath,
}: {
	readonly track: Track;
	readonly currentPath: string;
}) {
	const headingId = `${track.id}-track`;

	return (
		<section aria-labelledby={headingId}>
			<h2 id={headingId} className={styles.trackLabel}>
				{track.label}
			</h2>
			<ul className={styles.navList}>
				{patternRegistry
					.filter((pattern) => pattern.track === track.id)
					.map((pattern) => (
						<li key={pattern.path}>
							<Link
								to={pattern.path}
								className={`${styles.navItem} ${currentPath === pattern.path ? styles.active : ""}`}
							>
								<span className={styles.navLabel}>{pattern.label}</span>
							</Link>
						</li>
					))}
			</ul>
		</section>
	);
}

export function Layout() {
	const location = useLocation();
	const pageTitle = getPageTitle(location.pathname);

	return (
		<div className={styles.layoutContainer}>
			<nav className={styles.sidebar}>
				<div className={styles.logoMark}>
					<LogoMark />
				</div>
				<div className={styles.tracks}>
					{tracks.map((track) => (
						<TrackNavigation
							key={track.id}
							track={track}
							currentPath={location.pathname}
						/>
					))}
				</div>
				<div className={styles.projectName}>
					<span>Interactive</span>
					<span>Architecture</span>
				</div>
			</nav>

			<div className={styles.mainContent}>
				<header className={styles.header}>
					<h1>{pageTitle}</h1>
					<ThemeToggle />
				</header>
				<div className={styles.diagramArea}>
					<Outlet />
				</div>
			</div>
		</div>
	);
}
