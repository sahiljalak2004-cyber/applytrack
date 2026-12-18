import {
  APPLICATION_STATUSES,
  PROGRESS_STAGES,
  formatDate,
  getCompanyAvatarGradient,
  getCompanyInitials,
  getPriorityClass,
  getRelativeDateLabel,
  getStageIndex,
  getStatusClass,
  isSafeHttpUrl,
} from "../utils/format";
import {
  CalendarIcon,
  ClockIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PencilIcon,
  TrashIcon,
  WalletIcon,
} from "./Icons";

export default function ApplicationCard({
  application,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  const { followUpState } = application;
  const cardStateClass =
    followUpState === "overdue"
      ? "overdue"
      : followUpState === "today"
        ? "today"
        : application.status === "Offer"
          ? "is-offer"
          : "";

  const followUpLabel =
    followUpState === "overdue"
      ? `Overdue · ${formatDate(application.followUpDate)}`
      : followUpState === "today"
        ? "Follow-up Today"
        : followUpState === "upcoming"
          ? `Follow-up · ${formatDate(application.followUpDate)}`
          : null;

  const hasValidLink = isSafeHttpUrl(application.jobUrl);
  const stageIdx = getStageIndex(application.status);
  const isRejected = application.status === "Rejected";

  return (
    <article className={`app-card ${cardStateClass}`}>
      <div className="app-card-top">
        <div className="company-block">
          <div
            className="company-avatar"
            style={{ background: getCompanyAvatarGradient(application.company) }}
          >
            {getCompanyInitials(application.company)}
          </div>
          <div className="company-info">
            <h3 className="company-name">{application.company}</h3>
            <p className="role-title">{application.role}</p>
          </div>
        </div>

        <select
          className={`status-select ${getStatusClass(application.status)}`}
          value={application.status}
          onChange={(e) => onStatusChange(application._id, e.target.value)}
          aria-label={`Update status for ${application.company}`}
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Mini Stage Progress Stepper */}
      <div
        className={`stage-stepper ${isRejected ? "stepper-rejected" : ""}`}
        title={
          isRejected
            ? "Stage: Rejected"
            : `Stage ${stageIdx + 1} of ${PROGRESS_STAGES.length}: ${application.status}`
        }
        aria-hidden="true"
      >
        {PROGRESS_STAGES.map((stage, idx) => (
          <div
            key={stage}
            className={`stepper-bar ${
              isRejected
                ? "bar-rejected"
                : idx <= stageIdx
                  ? application.status === "Offer"
                    ? "bar-offer"
                    : "bar-active"
                  : ""
            }`}
          />
        ))}
      </div>

      <div className="badges-row">
        <span className="badge badge-neutral">{application.workMode}</span>
        <span className={`badge ${getPriorityClass(application.priority)}`}>
          <span className="badge-dot" />
          {application.priority} Priority
        </span>
        {application.compensation && (
          <span className="badge badge-comp">
            <WalletIcon size={12} />
            {application.compensation}
          </span>
        )}
        {followUpLabel && (
          <span className={`badge alert-${followUpState}`}>
            <ClockIcon size={12} />
            {followUpLabel}
          </span>
        )}
      </div>

      <div className="meta-grid">
        {application.location && (
          <span className="meta-item">
            <MapPinIcon size={13} />
            {application.location}
          </span>
        )}
        <span className="meta-item">
          <CalendarIcon size={13} />
          {formatDate(application.appliedDate)}
          <span className="meta-rel">
            ({getRelativeDateLabel(application.appliedDate)})
          </span>
        </span>
      </div>

      {application.notes && <p className="card-notes">{application.notes}</p>}

      <div className="app-card-footer">
        <div>
          {hasValidLink ? (
            <a
              className="job-link"
              href={application.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Job Posting</span>
              <ExternalLinkIcon size={13} />
            </a>
          ) : (
            <span className="no-link-label">No posting link</span>
          )}
        </div>

        <div className="card-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(application)}
          >
            <PencilIcon size={13} />
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            onClick={() => onDelete(application)}
          >
            <TrashIcon size={13} />
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
