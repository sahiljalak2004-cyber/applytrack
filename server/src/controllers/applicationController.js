import {
  APPLICATION_STATUSES,
  Application,
  PRIORITIES,
  WORK_MODES,
} from "../models/Application.js";
import {
  calculateProgressRate,
  classifyFollowUp,
  getTodayUtcBounds,
} from "../utils/followUp.js";
import {
  HttpError,
  assertValidObjectId,
  escapeRegex,
  validateApplicationPayload,
  validateStatusValue,
} from "../utils/validators.js";

function withFollowUpState(doc) {
  return {
    ...doc,
    followUpState: classifyFollowUp(doc.followUpDate, doc.status),
  };
}

export async function listApplications(req, res) {
  const filter = {};

  if (req.query.status && req.query.status !== "All") {
    const status = String(req.query.status);
    if (APPLICATION_STATUSES.includes(status)) {
      filter.status = status;
    }
  }

  if (req.query.workMode && req.query.workMode !== "All") {
    const workMode = String(req.query.workMode);
    if (WORK_MODES.includes(workMode)) {
      filter.workMode = workMode;
    }
  }

  if (req.query.priority && req.query.priority !== "All") {
    const priority = String(req.query.priority);
    if (PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }
  }

  if (req.query.followUp === "due") {
    const { end } = getTodayUtcBounds();
    filter.followUpDate = { $ne: null, $lt: end };
    filter.status = filter.status || { $nin: ["Offer", "Rejected"] };
  }

  if (req.query.search && String(req.query.search).trim()) {
    const trimmedSearch = String(req.query.search).trim().slice(0, 100);
    const pattern = escapeRegex(trimmedSearch);
    filter.$or = [
      { company: { $regex: pattern, $options: "i" } },
      { role: { $regex: pattern, $options: "i" } },
      { location: { $regex: pattern, $options: "i" } },
      { notes: { $regex: pattern, $options: "i" } },
    ];
  }

  const sortMap = {
    newest: { appliedDate: -1, createdAt: -1 },
    oldest: { appliedDate: 1, createdAt: 1 },
    followUp: { followUpDate: 1, appliedDate: -1 },
    company: { company: 1, role: 1 },
  };
  const sortOption = sortMap[req.query.sort] || sortMap.newest;

  const docs = await Application.find(filter).sort(sortOption).lean();
  res.json({ applications: docs.map(withFollowUpState) });
}

export async function getApplicationStats(req, res) {
  const { start, end } = getTodayUtcBounds();

  const [statusAgg, modeAgg, overdueCount, dueTodayCount, totalCount] =
    await Promise.all([
      Application.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $group: { _id: "$workMode", count: { $sum: 1 } } },
      ]),
      Application.countDocuments({
        followUpDate: { $ne: null, $lt: start },
        status: { $nin: ["Offer", "Rejected"] },
      }),
      Application.countDocuments({
        followUpDate: { $gte: start, $lt: end },
        status: { $nin: ["Offer", "Rejected"] },
      }),
      Application.countDocuments(),
    ]);

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
  for (const row of statusAgg) {
    if (row._id in byStatus) byStatus[row._id] = row.count;
  }

  const byWorkMode = Object.fromEntries(WORK_MODES.map((m) => [m, 0]));
  for (const row of modeAgg) {
    if (row._id in byWorkMode) byWorkMode[row._id] = row.count;
  }

  res.json({
    stats: {
      total: totalCount,
      byStatus,
      byWorkMode,
      activeInterviews: byStatus.Assessment + byStatus.Interview,
      offers: byStatus.Offer,
      overdueFollowUps: overdueCount,
      dueTodayFollowUps: dueTodayCount,
      followUpsDue: overdueCount + dueTodayCount,
      progressRate: calculateProgressRate(byStatus),
    },
  });
}

export async function getApplication(req, res) {
  const { id } = req.params;
  assertValidObjectId(id, "application ID");

  const doc = await Application.findById(id).lean();
  if (!doc) {
    throw new HttpError(404, "Application not found.");
  }

  res.json({ application: withFollowUpState(doc) });
}

export async function createApplication(req, res) {
  const cleanData = validateApplicationPayload(req.body);
  const created = await Application.create(cleanData);
  res.status(201).json({ application: withFollowUpState(created.toObject()) });
}

export async function updateApplication(req, res) {
  const { id } = req.params;
  assertValidObjectId(id, "application ID");

  const application = await Application.findById(id);
  if (!application) {
    throw new HttpError(404, "Application not found.");
  }

  const cleanData = validateApplicationPayload(req.body);
  Object.assign(application, cleanData);
  await application.save();

  res.json({ application: withFollowUpState(application.toObject()) });
}

export async function updateApplicationStatus(req, res) {
  const { id } = req.params;
  assertValidObjectId(id, "application ID");

  const status = validateStatusValue(String(req.body.status || ""));

  const application = await Application.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).lean();

  if (!application) {
    throw new HttpError(404, "Application not found.");
  }

  res.json({ application: withFollowUpState(application) });
}

export async function deleteApplication(req, res) {
  const { id } = req.params;
  assertValidObjectId(id, "application ID");

  const deleted = await Application.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, "Application not found.");
  }

  res.json({ message: "Application deleted successfully." });
}
