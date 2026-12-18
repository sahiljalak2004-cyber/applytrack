import mongoose from "mongoose";

export const APPLICATION_STATUSES = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
];

export const WORK_MODES = ["Remote", "Hybrid", "Onsite"];

export const PRIORITIES = ["Low", "Medium", "High"];

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required."],
      trim: true,
      minlength: [2, "Company name must be at least 2 characters."],
      maxlength: [80, "Company name must be under 80 characters."],
    },
    role: {
      type: String,
      required: [true, "Role title is required."],
      trim: true,
      minlength: [2, "Role title must be at least 2 characters."],
      maxlength: [100, "Role title must be under 100 characters."],
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "Applied",
      index: true,
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: "Remote",
    },
    location: {
      type: String,
      trim: true,
      maxlength: [80, "Location must be under 80 characters."],
      default: "",
    },
    compensation: {
      type: String,
      trim: true,
      maxlength: [60, "Compensation note must be under 60 characters."],
      default: "",
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [300, "Job URL must be under 300 characters."],
      default: "",
      validate: {
        validator: (value) => {
          if (!value) return true;
          try {
            const parsed = new URL(value);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
        message: "Job URL must be a valid link starting with http:// or https://.",
      },
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: "Medium",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [600, "Notes must be under 600 characters."],
      default: "",
    },
  },
  { timestamps: true }
);

applicationSchema.index({ status: 1, followUpDate: 1 });
applicationSchema.index({ followUpDate: 1, status: 1 });
applicationSchema.index({ appliedDate: -1, createdAt: -1 });
applicationSchema.index({ company: 1, role: 1 });

export const Application = mongoose.model("Application", applicationSchema);
