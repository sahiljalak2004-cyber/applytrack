import {
  BellIcon,
  BriefcaseIcon,
  SparklesIcon,
  TrendingUpIcon,
  TrophyIcon,
} from "./Icons";

export default function SummaryCards({ stats, onShowFollowUpsDue }) {
  const total = stats?.total || 0;
  const activeInterviews = stats?.activeInterviews || 0;
  const offers = stats?.offers || 0;
  const followUpsDue = stats?.followUpsDue || 0;
  const overdue = stats?.overdueFollowUps || 0;
  const progressRate = stats?.progressRate || 0;

  return (
    <section className="stats-grid" aria-label="Application statistics">
      <div className="stat-card stat-indigo">
        <div className="stat-top">
          <span className="stat-label">Total Tracked</span>
          <span className="stat-icon icon-indigo">
            <BriefcaseIcon size={17} />
          </span>
        </div>
        <div className="stat-value">{total}</div>
        <div className="stat-hint">
          <strong>{stats?.byStatus?.Saved || 0}</strong> saved ·{" "}
          <strong>{stats?.byStatus?.Applied || 0}</strong> applied
        </div>
      </div>

      <div className="stat-card stat-blue">
        <div className="stat-top">
          <span className="stat-label">Active Pipeline</span>
          <span className="stat-icon icon-blue">
            <SparklesIcon size={17} />
          </span>
        </div>
        <div className="stat-value accent-primary">{activeInterviews}</div>
        <div className="stat-hint">
          <strong>{stats?.byStatus?.Assessment || 0}</strong> OA ·{" "}
          <strong>{stats?.byStatus?.Interview || 0}</strong> interview
        </div>
      </div>

      <div className="stat-card stat-emerald">
        <div className="stat-top">
          <span className="stat-label">Offers</span>
          <span className="stat-icon icon-emerald">
            <TrophyIcon size={17} />
          </span>
        </div>
        <div className="stat-value accent-success">{offers}</div>
        <div className="stat-hint">
          <strong>{stats?.byStatus?.Rejected || 0}</strong> rejected
        </div>
      </div>

      <div
        className={`stat-card clickable ${
          overdue > 0 ? "stat-rose" : followUpsDue > 0 ? "stat-amber" : "stat-emerald"
        }`}
        role="button"
        tabIndex={0}
        onClick={onShowFollowUpsDue}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onShowFollowUpsDue();
          }
        }}
        title="Click to filter follow-ups due"
      >
        <div className="stat-top">
          <span className="stat-label">
            Follow-Ups Due
            {overdue > 0 && <span className="pulse-dot" aria-hidden="true" />}
          </span>
          <span
            className={`stat-icon ${
              overdue > 0
                ? "icon-rose"
                : followUpsDue > 0
                  ? "icon-amber"
                  : "icon-emerald"
            }`}
          >
            <BellIcon size={17} />
          </span>
        </div>
        <div
          className={`stat-value ${
            overdue > 0
              ? "accent-danger"
              : followUpsDue > 0
                ? "accent-warning"
                : "accent-success"
          }`}
        >
          {followUpsDue}
        </div>
        <div className="stat-hint">
          {overdue > 0
            ? `${overdue} overdue · click to review`
            : followUpsDue > 0
              ? "Due today · click to review"
              : "All caught up"}
        </div>
      </div>

      <div className="stat-card stat-violet">
        <div className="stat-top">
          <span className="stat-label">Progress Rate</span>
          <span className="stat-icon icon-violet">
            <TrendingUpIcon size={17} />
          </span>
        </div>
        <div className="stat-value">{progressRate}%</div>
        <div className="stat-progress-track" aria-hidden="true">
          <div
            className="stat-progress-fill"
            style={{ width: `${Math.min(100, Math.max(0, progressRate))}%` }}
          />
        </div>
        <div className="stat-hint">OA / interview / offer ratio</div>
      </div>
    </section>
  );
}
