import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Application } from "../models/Application.js";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/applytrack";

function daysFromNow(days) {
  return new Date(Date.now() + days * 86400000);
}

const sampleApplications = [
  {
    company: "Frigga Cloud Labs",
    role: "Software Developer Intern",
    status: "Assessment",
    workMode: "Remote",
    location: "India",
    compensation: "Stipend TBD",
    jobUrl: "https://www.frigga.cloud",
    appliedDate: daysFromNow(-4),
    followUpDate: daysFromNow(2),
    priority: "High",
    notes: "Building MERN practical assessment and documenting Code0 usage.",
  },
  {
    company: "Razorpay",
    role: "Backend Engineering Intern",
    status: "Interview",
    workMode: "Hybrid",
    location: "Bengaluru",
    compensation: "₹45,000 / mo",
    jobUrl: "https://razorpay.com/jobs/",
    appliedDate: daysFromNow(-12),
    followUpDate: daysFromNow(-1),
    priority: "High",
    notes: "Technical round 1 completed. Revise REST API design and MongoDB indexing.",
  },
  {
    company: "Postman",
    role: "Software Engineer Intern",
    status: "Applied",
    workMode: "Hybrid",
    location: "Bengaluru",
    compensation: "₹50,000 / mo",
    jobUrl: "https://www.postman.com/company/careers/",
    appliedDate: daysFromNow(-7),
    followUpDate: daysFromNow(0),
    priority: "High",
    notes: "Applied via careers portal with portfolio link.",
  },
  {
    company: "Atlassian",
    role: "Frontend Intern",
    status: "Saved",
    workMode: "Remote",
    location: "India",
    compensation: "₹60,000 / mo",
    jobUrl: "https://www.atlassian.com/company/careers",
    appliedDate: daysFromNow(-2),
    followUpDate: daysFromNow(4),
    priority: "Medium",
    notes: "Tailor resume to highlight React accessibility and state management.",
  },
  {
    company: "Zoho",
    role: "Web Developer Intern",
    status: "Offer",
    workMode: "Onsite",
    location: "Chennai",
    compensation: "₹25,000 / mo",
    jobUrl: "https://www.zoho.com/careers/",
    appliedDate: daysFromNow(-22),
    followUpDate: null,
    priority: "Medium",
    notes: "Received offer letter — review joining date options.",
  },
  {
    company: "Flipkart",
    role: "SDE Intern",
    status: "Rejected",
    workMode: "Hybrid",
    location: "Bengaluru",
    compensation: "₹55,000 / mo",
    jobUrl: "https://www.flipkartcareers.com/",
    appliedDate: daysFromNow(-18),
    followUpDate: null,
    priority: "Low",
    notes: "Rejected after online coding round. Practice more DP/graph problems.",
  },
];

async function seed() {
  await connectDB(MONGODB_URI);
  await Application.deleteMany({});
  await Application.insertMany(sampleApplications);
  console.log(`Seed completed: inserted ${sampleApplications.length} applications.`);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
