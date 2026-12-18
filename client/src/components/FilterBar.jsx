import { useEffect, useRef } from "react";
import { PRIORITIES, WORK_MODES } from "../utils/format";
import {
  ChevronDownIcon,
  LayoutGridIcon,
  ListIcon,
  RotateCcwIcon,
  SearchIcon,
  XIcon,
} from "./Icons";

export default function FilterBar({
  filters,
  onChange,
  onReset,
  viewMode,
  onViewModeChange,
  resultCount,
}) {
  const searchRef = useRef(null);

  useEffect(() => {
    function handleKey(e) {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement?.tagName
        )
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const hasFilters =
    Boolean(filters.search) ||
    filters.workMode !== "All" ||
    filters.priority !== "All" ||
    filters.followUp !== "All" ||
    filters.status !== "All" ||
    filters.sort !== "newest";

  return (
    <div className="filter-shell">
      <div className="filter-bar">
        <div className="search-wrap">
          <SearchIcon size={16} className="search-icon" />
          <input
            ref={searchRef}
            className="input search-input"
            placeholder="Search company, role, location, or notes..."
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            aria-label="Search applications"
          />
          {filters.search ? (
            <button
              type="button"
              className="search-clear"
              onClick={() => onChange({ search: "" })}
              aria-label="Clear search"
            >
              <XIcon size={14} />
            </button>
          ) : (
            <kbd className="search-kbd" aria-hidden="true">
              /
            </kbd>
          )}
        </div>

        <div className="select-wrap">
          <select
            className="select"
            value={filters.workMode}
            onChange={(e) => onChange({ workMode: e.target.value })}
            aria-label="Filter by work mode"
          >
            <option value="All">All Modes</option>
            {WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={15} className="select-chevron" />
        </div>

        <div className="select-wrap">
          <select
            className="select"
            value={filters.priority}
            onChange={(e) => onChange({ priority: e.target.value })}
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} Priority
              </option>
            ))}
          </select>
          <ChevronDownIcon size={15} className="select-chevron" />
        </div>

        <div className="select-wrap">
          <select
            className="select"
            value={filters.followUp}
            onChange={(e) => onChange({ followUp: e.target.value })}
            aria-label="Filter by follow-up"
          >
            <option value="All">Any Follow-Up</option>
            <option value="due">Due / Overdue</option>
          </select>
          <ChevronDownIcon size={15} className="select-chevron" />
        </div>

        <div className="select-wrap">
          <select
            className="select"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
            aria-label="Sort applications"
          >
            <option value="newest">Newest Applied</option>
            <option value="oldest">Oldest Applied</option>
            <option value="followUp">Follow-Up Date</option>
            <option value="company">Company (A–Z)</option>
          </select>
          <ChevronDownIcon size={15} className="select-chevron" />
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm btn-clear"
          onClick={onReset}
          disabled={!hasFilters}
          title="Reset all filters"
        >
          <RotateCcwIcon size={14} />
          Reset
        </button>
      </div>

      <div className="results-toolbar">
        <span className="results-count">
          Showing <strong>{resultCount}</strong>{" "}
          {resultCount === 1 ? "application" : "applications"}
          {hasFilters && <span className="filtered-tag">Filtered</span>}
        </span>

        <div className="view-toggle" role="group" aria-label="Display layout">
          <button
            type="button"
            className={`view-btn ${viewMode === "cards" ? "active" : ""}`}
            onClick={() => onViewModeChange("cards")}
            aria-pressed={viewMode === "cards"}
            title="Card view"
          >
            <LayoutGridIcon size={15} />
            <span>Cards</span>
          </button>
          <button
            type="button"
            className={`view-btn ${viewMode === "table" ? "active" : ""}`}
            onClick={() => onViewModeChange("table")}
            aria-pressed={viewMode === "table"}
            title="Table view"
          >
            <ListIcon size={15} />
            <span>Table</span>
          </button>
        </div>
      </div>
    </div>
  );
}
