import {Link, Outlet, useLocation} from 'react-router-dom';
import styles from './Layout.module.css';

type PatternConfig = {
  path: string;
  label: string;
};

const PATTERNS: PatternConfig[] = [
  {
    path: '/transaction-script',
    label: 'Transaction Script',
  },
  {
    path: '/command-bus',
    label: 'Command Bus',
  },
  {
    path: '/event-bus',
    label: 'Event Bus',
  },
  {
    path: '/query-bus',
    label: 'Query Bus',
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
      width="32"
      height="32"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      {/* Outer ring nodes and lines */}
      <g className={styles.logoOuter}>
        {/* Outer nodes */}
        <circle cx="14" cy="6" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="21" cy="10" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="21" cy="18" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="14" cy="22" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="7" cy="18" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="7" cy="10" r="1.5" fill="currentColor" opacity="0.7" />

        {/* Outer ring lines */}
        <line x1="14" y1="6" x2="21" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="21" y1="10" x2="21" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="21" y1="18" x2="14" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="14" y1="22" x2="7" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="7" y1="18" x2="7" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="7" y1="10" x2="14" y2="6" stroke="currentColor" strokeWidth="1" opacity="0.35" />

        {/* Star spokes from center to outer nodes */}
        <line x1="14" y1="14" x2="14" y2="6" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="21" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="21" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="14" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="7" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="7" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      </g>

      {/* Center node */}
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
                >
                  <span className={styles.navLabel}>{pattern.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className={styles.projectName}>
          <span>Interactive</span>
          <span>Architecture</span>
        </div>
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
