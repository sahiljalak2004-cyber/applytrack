import { APPLICATION_STATUSES, STAGE_COLORS, WORK_MODES } from "../utils/format";
import { LayersIcon } from "./Icons";

export default function StatusPipelineBar({
  stats,
  activeStatus,
  onSelectStatus,
}) {
  const total = stats?.total || 0;
  const byStatus = stats?.byStatus || {};
  const byWorkMode = stats?.byWorkMode || {};

  return (
    <section className="pipeline-card" aria-label="Hiring pipeline overview">
      <div className="pipeline-head">
        <div className="pipeline-heading">
          <LayersIcon size={15} />
          <span>Pipeline Distribution</span>
        </div>

        <div className="mode-chips" aria-label="Work mode breakdown">
          {WORK_MODES.map((mode) => (
            <span key={mode} className="mode-chip">
              <span>{mode}</span>
              <strong>{byWorkMode[mode] || 0}</strong>
            </span>
          ))}
        </div>
      </div>

      {total > 0 && (
        <div
          className="pipeline-bar-track"
          role="img"
          aria-label="Visual proportion of applications in each stage"
        >
          {APPLICATION_STATUSES.map((status) => {
            const count = byStatus[status] || 0;
            if (count === 0) return null;
            const pct = (count / total) * 100;
            return (
              <button
                key={status}
                type="button"
                className={`pipeline-segment ${
                  activeStatus === status ? "segment-active" : ""
                }`}
                style={{
                  width: `${pct}%`,
                  background: STAGE_COLORS[status],
                }}
                title={`${status}: ${count} (${Math.round(pct)}%)`}
                aria-label={`Filter ${status}: ${count} applications`}
                onClick={() =>
                  onSelectStatus(activeStatus === status ? "All" : status)
                }
              />
            );
          })}
        </div>
      )}

      <div className="pipeline-pills" role="tablist" aria-label="Filter by status stage">
        <button
          type="button"
          role="tab"
          aria-selected={activeStatus === "All"}
          className={`pipeline-pill ${activeStatus === "All" ? "active" : ""}`}
          onClick={() => onSelectStatus("All")}
        >
          All Stages
          <span className="pill-count">{total}</span>
        </button>

        {APPLICATION_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            role="tab"
            aria-selected={activeStatus === status}
            className={`pipeline-pill ${activeStatus === status ? "active" : ""}`}
            onClick={() => onSelectStatus(status)}
          >
            <span
              className="stage-dot"
              style={{ background: STAGE_COLORS[status] }}
              aria-hidden="true"
            />
            {status}
            <span className="pill-count">{byStatus[status] || 0}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
