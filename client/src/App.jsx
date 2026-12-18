import { useCallback, useEffect, useState } from "react";
import { api } from "./api/client";
import SummaryCards from "./components/SummaryCards";
import StatusPipelineBar from "./components/StatusPipelineBar";
import FilterBar from "./components/FilterBar";
import ApplicationCard from "./components/ApplicationCard";
import ApplicationTable from "./components/ApplicationTable";
import ApplicationModal from "./components/ApplicationModal";
import ConfirmModal from "./components/ConfirmModal";
import Toast from "./components/Toast";
import {
  AlertCircleIcon,
  BellIcon,
  BriefcaseIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
} from "./components/Icons";

const DEFAULT_FILTERS = {
  search: "",
  status: "All",
  workMode: "All",
  priority: "All",
  followUp: "All",
  sort: "newest",
};

function LoadingSkeleton({ viewMode }) {
  if (viewMode === "table") {
    return (
      <div className="card skeleton-table" aria-busy="true" aria-label="Loading applications">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton-row">
            <div className="skel skel-avatar-sm" />
            <div className="skel skel-line-lg" />
            <div className="skel skel-pill" />
            <div className="skel skel-line-sm" />
            <div className="skel skel-pill" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="cards-grid" aria-busy="true" aria-label="Loading applications">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="card skeleton-card">
          <div className="skeleton-top">
            <div className="skel skel-avatar" />
            <div className="skeleton-lines">
              <div className="skel skel-title" />
              <div className="skel skel-sub" />
            </div>
            <div className="skel skel-pill" />
          </div>
          <div className="skel skel-bar" />
          <div className="skeleton-badges">
            <div className="skel skel-pill" />
            <div className="skel skel-pill" />
            <div className="skel skel-pill" />
          </div>
          <div className="skel skel-note" />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    return localStorage.getItem("applytrack-theme") || "light";
  });
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window === "undefined") return "cards";
    return localStorage.getItem("applytrack-view") || "cards";
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const [modalState, setModalState] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("applytrack-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("applytrack-view", viewMode);
  }, [viewMode]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const data = await api.getStats();
      setStats(data.stats);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const fetchApplications = useCallback(async (activeFilters) => {
    setIsLoading(true);
    try {
      const data = await api.listApplications(activeFilters);
      setApplications(data.applications || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications(filters);
    }, 150);
    return () => clearTimeout(timer);
  }, [filters, fetchApplications]);

  async function refreshAll() {
    await Promise.all([fetchStats(), fetchApplications(filters)]);
  }

  function handleFilterChange(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  function handleShowFollowUpsDue() {
    setFilters({
      ...DEFAULT_FILTERS,
      followUp: "due",
      sort: "followUp",
    });
  }

  async function handleSaveApplication(payload) {
    if (modalState?.application) {
      await api.updateApplication(modalState.application._id, payload);
      showToast(`Updated ${payload.company}.`);
    } else {
      await api.createApplication(payload);
      showToast(`Added ${payload.company} — ${payload.role}.`);
    }
    setModalState(null);
    await refreshAll();
  }

  async function handleQuickStatusChange(id, nextStatus) {
    try {
      await api.updateStatus(id, nextStatus);
      showToast(`Moved stage to ${nextStatus}.`);
      await refreshAll();
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.deleteApplication(deleteTarget._id);
      showToast(`Removed ${deleteTarget.company}.`);
      setDeleteTarget(null);
      await refreshAll();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== "All" ||
    filters.workMode !== "All" ||
    filters.priority !== "All" ||
    filters.followUp !== "All";

  const dueCount = stats?.followUpsDue || 0;
  const overdueCount = stats?.overdueFollowUps || 0;

  return (
    <div className="app-shell">
      <div className="ambient-glow" aria-hidden="true" />

      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 17.5L9.5 6h2.6l5.5 11.5h-2.5l-1.1-2.5H7.6l-1.1 2.5H4zm4.5-4.7h4.6L10.8 7.6 8.5 12.8z"
                  fill="currentColor"
                />
                <circle cx="19" cy="6.5" r="2.5" fill="#67e8f9" />
              </svg>
            </div>
            <div>
              <div className="brand-title">
                ApplyTrack
                <span className="brand-pill">MERN</span>
              </div>
              <div className="brand-subtitle">
                Internship &amp; Job Pipeline Workspace
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            {dueCount > 0 && (
              <button
                type="button"
                className={`due-alert-btn ${overdueCount > 0 ? "is-overdue" : ""}`}
                onClick={handleShowFollowUpsDue}
                title="View follow-ups due"
              >
                <BellIcon size={14} />
                <span>{dueCount} due</span>
              </button>
            )}

            <button
              type="button"
              className="theme-btn"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? <MoonIcon size={17} /> : <SunIcon size={17} />}
            </button>

            <button
              type="button"
              className="btn btn-primary btn-glow"
              onClick={() => setModalState({ mode: "create" })}
            >
              <PlusIcon size={16} />
              <span>Add Application</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero-strip">
          <div>
            <h1 className="hero-title">Application Dashboard</h1>
            <p className="hero-subtitle">
              Track every role from saved bookmark to final offer — with live
              pipeline stats and smart follow-up alerts.
            </p>
          </div>
          <div className="hero-badge-row">
            <span className="hero-meta-chip">
              <span className="live-dot" aria-hidden="true" />
              Synced with MongoDB Atlas
            </span>
          </div>
        </section>

        {error && (
          <div className="error-banner" role="alert">
            <div className="error-banner-left">
              <AlertCircleIcon size={17} />
              <span>{error}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={refreshAll}
            >
              Retry
            </button>
          </div>
        )}

        <SummaryCards
          stats={stats}
          onShowFollowUpsDue={handleShowFollowUpsDue}
        />

        <StatusPipelineBar
          stats={stats}
          activeStatus={filters.status}
          onSelectStatus={(status) => handleFilterChange({ status })}
        />

        <FilterBar
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          resultCount={applications.length}
        />

        {isLoading ? (
          <LoadingSkeleton viewMode={viewMode} />
        ) : applications.length === 0 ? (
          <div className="card state-box">
            <div className="empty-illustration" aria-hidden="true">
              <BriefcaseIcon size={28} />
            </div>
            <h2 className="state-title">
              {hasActiveFilters
                ? "No matching applications"
                : "Your pipeline starts here"}
            </h2>
            <p className="state-desc">
              {hasActiveFilters
                ? "No applications match your current search or filter combination. Try resetting filters to view everything."
                : "Add your first internship or job application to track stages, interview notes, and follow-up dates in one place."}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetFilters}
              >
                Reset All Filters
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalState({ mode: "create" })}
              >
                <PlusIcon size={16} />
                Add Your First Application
              </button>
            )}
          </div>
        ) : viewMode === "table" ? (
          <ApplicationTable
            applications={applications}
            onStatusChange={handleQuickStatusChange}
            onEdit={(application) =>
              setModalState({ mode: "edit", application })
            }
            onDelete={(application) => setDeleteTarget(application)}
          />
        ) : (
          <section className="cards-grid" aria-label="Tracked applications">
            {applications.map((app) => (
              <ApplicationCard
                key={app._id}
                application={app}
                onStatusChange={handleQuickStatusChange}
                onEdit={(application) =>
                  setModalState({ mode: "edit", application })
                }
                onDelete={(application) => setDeleteTarget(application)}
              />
            ))}
          </section>
        )}
      </main>

      <footer className="app-footer">
        <span>
          <strong>ApplyTrack</strong> · Built with React, Express, Node.js &amp;
          MongoDB
        </span>
        <span>Press / anytime to search</span>
      </footer>

      {modalState && (
        <ApplicationModal
          initialApplication={modalState.application}
          onClose={() => setModalState(null)}
          onSave={handleSaveApplication}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Application"
          message={`Remove "${deleteTarget.company} — ${deleteTarget.role}" from your tracker? This action cannot be undone.`}
          confirmLabel="Delete"
          isBusy={isDeleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
