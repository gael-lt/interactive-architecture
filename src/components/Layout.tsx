import {Link, Outlet, useLocation} from 'react-router-dom';
import styles from './Layout.module.css';
import {PATTERN_ACCENTS} from './layoutTypes';

type PatternConfig = {
  path: string;
  label: string;
  shortLabel: string;
  accent: string;
  icon: React.ReactElement;
};

const PATTERNS: PatternConfig[] = [
  {
    path: '/command-bus',
    label: 'Command Bus',
    shortLabel: 'CMD',
    accent: PATTERN_ACCENTS['/command-bus'],
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="1" y="4" width="14" height="8" stroke="currentColor" strokeWidth="1" />
        <line x1="5" y1="4" x2="5" y2="12" stroke="currentColor" strokeWidth="1" />
      </svg>
    ),
  },
  {
    path: '/event-bus',
    label: 'Event Bus',
    shortLabel: 'EVT',
    accent: PATTERN_ACCENTS['/event-bus'],
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1" />
        <line x1="8" y1="3" x2="8" y2="13" stroke="currentColor" strokeWidth="1" />
        <line x1="3" y1="8" x2="13" y2="8" stroke="currentColor" strokeWidth="1" />
      </svg>
    ),
  },
  {
    path: '/query-bus',
    label: 'Query Bus',
    shortLabel: 'QRY',
    accent: PATTERN_ACCENTS['/query-bus'],
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M2 12 L8 4 L14 12 Z" stroke="currentColor" strokeWidth="1" />
      </svg>
    ),
  },
];

function getPageTitle(pathname: string): string {
  const pattern = PATTERNS.find((p) => p.path === pathname);
  return pattern ? pattern.label : 'Architecture Patterns';
}

export function LogoMark() {
  return (
    <svg
      className={styles.logoMarkSvg}
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="24" height="24" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <rect x="6" y="6" width="16" height="16" stroke="currentColor" strokeWidth="1" />
      <circle cx="14" cy="14" r="3" fill="currentColor" opacity="0.8" />
    </svg>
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
        <ul className={styles.navList}>
          {PATTERNS.map((pattern) => {
            const isActive = location.pathname === pattern.path;
            return (
              <li key={pattern.path}>
                <Link
                  to={pattern.path}
                  className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                  data-accent={pattern.accent}
                >
                  <span className={styles.navIcon}>{pattern.icon}</span>
                  <span className={styles.navLabel}>{pattern.shortLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className={styles.versionTag}>v0.1</div>
      </nav>

      <div className={styles.mainContent}>
        <header className={styles.header}>
          <h1>{pageTitle}</h1>
        </header>
        <div className={styles.diagramArea}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
