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
		<svg
			className={styles.logoMarkSvg}
			width="32"
			height="32"
			viewBox="0 0 28 28"
			fill="none"
			aria-hidden="true"
		>
			<g className={styles.logoOuter}>
				<circle cx="14" cy="6" r="1.5" fill="currentColor" opacity="0.7" />
				<circle cx="21" cy="10" r="1.5" fill="currentColor" opacity="0.7" />
				<circle cx="21" cy="18" r="1.5" fill="currentColor" opacity="0.7" />
				<circle cx="14" cy="22" r="1.5" fill="currentColor" opacity="0.7" />
				<circle cx="7" cy="18" r="1.5" fill="currentColor" opacity="0.7" />
				<circle cx="7" cy="10" r="1.5" fill="currentColor" opacity="0.7" />

				<line
					x1="14"
					y1="6"
					x2="21"
					y2="10"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.35"
				/>
				<line
					x1="21"
					y1="10"
					x2="21"
					y2="18"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.35"
				/>
				<line
					x1="21"
					y1="18"
					x2="14"
					y2="22"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.35"
				/>
				<line
					x1="14"
					y1="22"
					x2="7"
					y2="18"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.35"
				/>
				<line
					x1="7"
					y1="18"
					x2="7"
					y2="10"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.35"
				/>
				<line
					x1="7"
					y1="10"
					x2="14"
					y2="6"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.35"
				/>

				<line
					x1="14"
					y1="14"
					x2="14"
					y2="6"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.5"
				/>
				<line
					x1="14"
					y1="14"
					x2="21"
					y2="10"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.5"
				/>
				<line
					x1="14"
					y1="14"
					x2="21"
					y2="18"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.5"
				/>
				<line
					x1="14"
					y1="14"
					x2="14"
					y2="22"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.5"
				/>
				<line
					x1="14"
					y1="14"
					x2="7"
					y2="18"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.5"
				/>
				<line
					x1="14"
					y1="14"
					x2="7"
					y2="10"
					stroke="currentColor"
					strokeWidth="1"
					opacity="0.5"
				/>
			</g>

			<circle
				cx="14"
				cy="14"
				r="2.5"
				fill="currentColor"
				opacity="0.9"
				className={styles.logoCenter}
			/>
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
