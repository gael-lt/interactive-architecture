import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
	findPatternByPath,
	findPatternsByTrack,
	findSamePatternInTrack,
	type PatternRegistryEntry,
	type PatternTrack,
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

const DEFAULT_TRACK: PatternTrack = "journey";

function getTrackPath(
	track: PatternTrack,
	currentPattern: PatternRegistryEntry | undefined,
): string {
	const [firstPattern] = findPatternsByTrack(track);
	if (!currentPattern) {
		return firstPattern.path;
	}
	const samePattern = findSamePatternInTrack(currentPattern, track);
	return (samePattern ?? firstPattern).path;
}

function getPageTitle(pathname: string): string {
	return findPatternByPath(pathname)?.title ?? "Interactive Architecture";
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

function TrackSwitch({
	currentTrack,
	currentPattern,
}: {
	readonly currentTrack: PatternTrack;
	readonly currentPattern: PatternRegistryEntry | undefined;
}) {
	return (
		<div className={styles.trackSwitch}>
			{tracks.map(({ id, label }) => (
				<Link
					key={id}
					to={getTrackPath(id, currentPattern)}
					className={styles.track}
					aria-current={id === currentTrack ? "true" : undefined}
				>
					{label}
				</Link>
			))}
		</div>
	);
}

function PatternList({ track }: { readonly track: PatternTrack }) {
	return (
		<ul className={styles.navList}>
			{findPatternsByTrack(track).map(({ path, label }) => (
				<li key={path}>
					<NavLink to={path} end className={styles.navItem}>
						<span className={styles.navLabel}>{label}</span>
					</NavLink>
				</li>
			))}
		</ul>
	);
}

function Sidebar({ currentPath }: { readonly currentPath: string }) {
	const currentPattern = findPatternByPath(currentPath);
	const currentTrack = currentPattern?.track ?? DEFAULT_TRACK;

	return (
		<nav className={styles.sidebar} aria-label="Main">
			<Link
				to="/"
				className={styles.home}
				aria-label="Interactive Architecture, home"
			>
				<LogoMark />
				<span className={styles.projectName}>
					<span>Interactive</span>
					<span>Architecture</span>
				</span>
			</Link>
			<TrackSwitch
				currentTrack={currentTrack}
				currentPattern={currentPattern}
			/>
			<PatternList track={currentTrack} />
		</nav>
	);
}

export function Layout() {
	const location = useLocation();
	const pageTitle = getPageTitle(location.pathname);

	return (
		<div className={styles.layoutContainer}>
			<Sidebar currentPath={location.pathname} />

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
