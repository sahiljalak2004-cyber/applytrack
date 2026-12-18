import { useEffect, useState } from "react";
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
  isSafeHttpUrl,
  toDateInputValue,
} from "../utils/format";
import { AlertCircleIcon, XIcon } from "./Icons";

export default function ApplicationModal({
  initialApplication,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialApplication);

  const [company, setCompany] = useState(initialApplication?.company || "");
  const [role, setRole] = useState(initialApplication?.role || "");
  const [status, setStatus] = useState(initialApplication?.status || "Applied");
  const [workMode, setWorkMode] = useState(
    initialApplication?.workMode || "Remote"
  );
  const [priority, setPriority] = useState(
    initialApplication?.priority || "Medium"
  );
  const [location, setLocation] = useState(initialApplication?.location || "");
  const [compensation, setCompensation] = useState(
    initialApplication?.compensation || ""
  );
  const [jobUrl, setJobUrl] = useState(initialApplication?.jobUrl || "");
  const [appliedDate, setAppliedDate] = useState(
    toDateInputValue(initialApplication?.appliedDate || new Date())
  );
  const [followUpDate, setFollowUpDate] = useState(
    toDateInputValue(initialApplication?.followUpDate)
  );
  const [notes, setNotes] = useState(initialApplication?.notes || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    function handleEsc(e) {
      if (e.key === "Escape" && !submitting) onClose();
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose, submitting]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (company.trim().length < 2) {
      setError("Company name must be at least 2 characters.");
      return;
    }

    if (role.trim().length < 2) {
      setError("Role title must be at least 2 characters.");
      return;
    }

    const trimmedUrl = jobUrl.trim();
    if (trimmedUrl && !isSafeHttpUrl(trimmedUrl)) {
      setError("Job URL must start with http:// or https://.");
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        company: company.trim(),
        role: role.trim(),
        status,
        workMode,
        priority,
        location: location.trim(),
        compensation: compensation.trim(),
        jobUrl: trimmedUrl,
        appliedDate: appliedDate || undefined,
        followUpDate: followUpDate || null,
        notes: notes.trim(),
      });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-modal-title"
      >
        <div className="modal-header">
          <div>
            <h3 id="app-modal-title" className="modal-title">
              {isEditing ? "Edit Application" : "New Application"}
            </h3>
            <p className="modal-subtitle">
              {isEditing
                ? "Update stage, follow-up reminder, or interview notes."
                : "Log an internship or job opportunity to track in your pipeline."}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <XIcon size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-field">
                <label className="label" htmlFor="app-company">
                  Company *
                </label>
                <input
                  id="app-company"
                  className="input"
                  placeholder="e.g., Frigga Cloud Labs"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  maxLength={80}
                  autoFocus
                />
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-role">
                  Role / Position *
                </label>
                <input
                  id="app-role"
                  className="input"
                  placeholder="e.g., Software Developer Intern"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  maxLength={100}
                />
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-status">
                  Stage
                </label>
                <select
                  id="app-status"
                  className="select select-plain"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-mode">
                  Work Mode
                </label>
                <select
                  id="app-mode"
                  className="select select-plain"
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value)}
                >
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-priority">
                  Priority
                </label>
                <select
                  id="app-priority"
                  className="select select-plain"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-location">
                  Location
                </label>
                <input
                  id="app-location"
                  className="input"
                  placeholder="e.g., Bengaluru / India"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  maxLength={80}
                />
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-applied">
                  Applied Date
                </label>
                <input
                  id="app-applied"
                  className="input"
                  type="date"
                  value={appliedDate}
                  onChange={(e) => setAppliedDate(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-followup">
                  Follow-Up Date
                </label>
                <input
                  id="app-followup"
                  className="input"
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-comp">
                  Stipend / Salary
                </label>
                <input
                  id="app-comp"
                  className="input"
                  placeholder="e.g., ₹30,000 / mo"
                  value={compensation}
                  onChange={(e) => setCompensation(e.target.value)}
                  maxLength={60}
                />
              </div>

              <div className="form-field">
                <label className="label" htmlFor="app-url">
                  Job Posting URL
                </label>
                <input
                  id="app-url"
                  className="input"
                  type="url"
                  placeholder="https://company.com/careers/..."
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  maxLength={300}
                />
              </div>

              <div className="form-field full">
                <div className="label-row">
                  <label className="label" htmlFor="app-notes">
                    Notes / Interview Prep
                  </label>
                  <span className="char-count">{notes.length}/600</span>
                </div>
                <textarea
                  id="app-notes"
                  className="textarea"
                  rows={3}
                  placeholder="Referral contact, assessment deadline, topics to revise..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={600}
                />
              </div>

              {error && (
                <div className="form-field full">
                  <div className="form-error-box" role="alert">
                    <AlertCircleIcon size={16} />
                    <span>{error}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
