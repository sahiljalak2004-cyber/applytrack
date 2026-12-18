import mongoose from "mongoose";
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
} from "../models/Application.js";

export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function assertValidObjectId(id, label = "ID") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${label} format.`);
  }
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function isValidHttpUrl(rawUrl) {
  if (!rawUrl) return true;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateStatusValue(status) {
  if (!APPLICATION_STATUSES.includes(status)) {
    throw new HttpError(
      400,
      `Invalid status. Allowed values: ${APPLICATION_STATUSES.join(", ")}.`
    );
  }
  return status;
}

export function validateApplicationPayload(payload) {
  const company = typeof payload.company === "string" ? payload.company.trim() : "";
  if (company.length < 2) {
    throw new HttpError(400, "Company name must be at least 2 characters.");
  }
  if (company.length > 80) {
    throw new HttpError(400, "Company name must be under 80 characters.");
  }

  const role = typeof payload.role === "string" ? payload.role.trim() : "";
  if (role.length < 2) {
    throw new HttpError(400, "Role title must be at least 2 characters.");
  }
  if (role.length > 100) {
    throw new HttpError(400, "Role title must be under 100 characters.");
  }

  const rawStatus =
    typeof payload.status === "string" ? payload.status.trim() : "";
  const status = rawStatus ? validateStatusValue(rawStatus) : "Applied";

  const rawWorkMode =
    typeof payload.workMode === "string" ? payload.workMode.trim() : "";
  const workMode = rawWorkMode || "Remote";
  if (!WORK_MODES.includes(workMode)) {
    throw new HttpError(
      400,
      `Invalid work mode. Allowed values: ${WORK_MODES.join(", ")}.`
    );
  }

  const rawPriority =
    typeof payload.priority === "string" ? payload.priority.trim() : "";
  const priority = rawPriority || "Medium";
  if (!PRIORITIES.includes(priority)) {
    throw new HttpError(
      400,
      `Invalid priority. Allowed values: ${PRIORITIES.join(", ")}.`
    );
  }

  const jobUrl = typeof payload.jobUrl === "string" ? payload.jobUrl.trim() : "";
  if (jobUrl.length > 300) {
    throw new HttpError(400, "Job URL must be under 300 characters.");
  }
  if (jobUrl && !isValidHttpUrl(jobUrl)) {
    throw new HttpError(
      400,
      "Job URL must be a valid link starting with http:// or https://."
    );
  }

  let appliedDate = new Date();
  if (payload.appliedDate) {
    const parsed = new Date(payload.appliedDate);
    if (Number.isNaN(parsed.getTime())) {
      throw new HttpError(400, "Invalid applied date.");
    }
    appliedDate = parsed;
  }

  let followUpDate = null;
  if (payload.followUpDate) {
    const parsed = new Date(payload.followUpDate);
    if (Number.isNaN(parsed.getTime())) {
      throw new HttpError(400, "Invalid follow-up date.");
    }
    followUpDate = parsed;
  }

  const location =
    typeof payload.location === "string" ? payload.location.trim() : "";
  if (location.length > 80) {
    throw new HttpError(400, "Location must be under 80 characters.");
  }

  const compensation =
    typeof payload.compensation === "string" ? payload.compensation.trim() : "";
  if (compensation.length > 60) {
    throw new HttpError(400, "Compensation note must be under 60 characters.");
  }

  const notes = typeof payload.notes === "string" ? payload.notes.trim() : "";
  if (notes.length > 600) {
    throw new HttpError(400, "Notes must be under 600 characters.");
  }

  return {
    company,
    role,
    status,
    workMode,
    location,
    compensation,
    jobUrl,
    appliedDate,
    followUpDate,
    priority,
    notes,
  };
}
