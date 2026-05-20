import { Outlet, useLocation, Link } from "react-router-dom";
import styles from "./Layout.module.css";

const PATTERNS = [
  { path: "/command-bus", label: "Command Bus" },
  { path: "/event-bus", label: "Event Bus" },
  { path: "/query-bus", label: "Query Bus" },
];

function getPageTitle(pathname: string): string {
  const pattern = PATTERNS.find((p) => p.path === pathname);
  return pattern ? pattern.label : "Architecture Patterns";
}

export function Layout() {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className={styles.layoutContainer}>
      <nav className={styles.sidebar}>
        {PATTERNS.map((pattern) => (
          <Link
            key={pattern.path}
            to={pattern.path}
            className={`${styles.navButton} ${
              location.pathname === pattern.path ? styles.active : ""
            }`}
          >
            {pattern.label}
          </Link>
        ))}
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
