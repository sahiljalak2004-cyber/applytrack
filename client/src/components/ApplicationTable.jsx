import {
  APPLICATION_STATUSES,
  formatDate,
  getCompanyAvatarGradient,
  getCompanyInitials,
  getPriorityClass,
  getStatusClass,
  isSafeHttpUrl,
} from "../utils/format";
import {
  ExternalLinkIcon,
  PencilIcon,
  TrashIcon,
} from "./Icons";

export default function ApplicationTable({
  applications,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  return (
    <div className="table-wrap">
      <table className="app-table" aria-label="Tracked applications table">
        <thead>
          <tr>
            <th>Company &amp; Role</th>
            <th>Stage</th>
            <th>Mode &amp; Location</th>
            <th>Priority</th>
            <th>Applied</th>
            <th>Follow-Up</th>
            <th className="th-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => {
            const hasValidLink = isSafeHttpUrl(app.jobUrl);
            const followUpLabel =
              app.followUpState === "overdue"
                ? `Overdue · ${formatDate(app.followUpDate)}`
                : app.followUpState === "today"
                  ? "Today"
                  : app.followUpState === "upcoming"
                    ? formatDate(app.followUpDate)
                    : "—";

            return (
              <tr
                key={app._id}
                className={
                  app.followUpState === "overdue"
                    ? "row-overdue"
                    : app.followUpState === "today"
                      ? "row-today"
                      : ""
                }
              >
                <td>
                  <div className="table-company">
                    <div
                      className="company-avatar avatar-sm"
                      style={{
                        background: getCompanyAvatarGradient(app.company),
                      }}
                    >
                      {getCompanyInitials(app.company)}
                    </div>
                    <div className="table-company-text">
                      <div className="table-company-name">
                        {app.company}
                        {hasValidLink && (
                          <a
                            href={app.jobUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-link-icon"
                            title="Open job posting"
                            aria-label={`Open job posting for ${app.company}`}
                          >
                            <ExternalLinkIcon size={13} />
                          </a>
                        )}
                      </div>
                      <div className="table-role">{app.role}</div>
                    </div>
                  </div>
                </td>

                <td>
                  <select
                    className={`status-select ${getStatusClass(app.status)}`}
                    value={app.status}
                    onChange={(e) => onStatusChange(app._id, e.target.value)}
                    aria-label={`Update status for ${app.company}`}
                  >
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <div className="table-mode">{app.workMode}</div>
                  {app.location && (
                    <div className="table-sub">{app.location}</div>
                  )}
                </td>

                <td>
                  <span className={`badge ${getPriorityClass(app.priority)}`}>
                    <span className="badge-dot" />
                    {app.priority}
                  </span>
                </td>

                <td className="tabular-cell">{formatDate(app.appliedDate)}</td>

                <td>
                  {app.followUpState !== "none" ? (
                    <span className={`badge alert-${app.followUpState}`}>
                      {followUpLabel}
                    </span>
                  ) : (
                    <span className="table-sub">—</span>
                  )}
                </td>

                <td className="td-right">
                  <div className="table-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onEdit(app)}
                      title="Edit application"
                      aria-label={`Edit ${app.company}`}
                    >
                      <PencilIcon size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() => onDelete(app)}
                      title="Delete application"
                      aria-label={`Delete ${app.company}`}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
