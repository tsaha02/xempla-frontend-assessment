import { useEffect, useState } from "react";
import { DashboardPage } from "./web/dashboard/DashboardPage";
import { WorkOrdersPage } from "./web/work-orders/WorkOrdersPage";
import { getMockMode, MOCK_MODES } from "./shared/mockServer";

/**
 * Switches between the two assessments.
 * The active tab is kept in the URL hash (#work-orders / #dashboard), so a
 * refresh keeps you on the same page and each one has a shareable link.
 * No router library: the doc doesn't mention one, and two tabs don't need it.
 */

const PAGES = [
  { hash: "work-orders", label: "1 · Work Orders" },
  { hash: "dashboard", label: "2 · Dashboard" },
] as const;

type PageHash = (typeof PAGES)[number]["hash"];

function readPageFromHash(): PageHash {
  const hash = window.location.hash.replace("#", "");
  return hash === "dashboard" ? "dashboard" : "work-orders";
}

export function App() {
  const [page, setPage] = useState<PageHash>(readPageFromHash);

  // Keep state in sync when the user presses Back/Forward.
  useEffect(() => {
    const onHashChange = () => setPage(readPageFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <>
      <nav className="app-nav" aria-label="Assessments">
        <span className="app-nav__title">Xempla Assessment</span>
        <div className="app-nav__links">
          {PAGES.map((item) => (
            <a
              key={item.hash}
              href={`#${item.hash}`}
              className="app-nav__link"
              aria-current={page === item.hash ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {page === "work-orders" ? <WorkOrdersPage /> : <DashboardPage />}

      <MockModeSwitcher page={page} />
    </>
  );
}

/** Small footer with links that reload the app in each mock API mode. */
function MockModeSwitcher({ page }: { page: PageHash }) {
  const current = getMockMode();

  return (
    <footer className="app-footer">
      <span>Test API states:</span>
      {MOCK_MODES.map((mode) => (
        <a
          key={mode}
          href={`?mock=${mode}#${page}`}
          aria-current={current === mode ? "true" : undefined}
        >
          {mode}
        </a>
      ))}
    </footer>
  );
}
