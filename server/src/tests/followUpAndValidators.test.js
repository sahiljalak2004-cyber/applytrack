import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateProgressRate,
  classifyFollowUp,
} from "../utils/followUp.js";
import {
  escapeRegex,
  isValidHttpUrl,
  validateApplicationPayload,
} from "../utils/validators.js";

test("classifyFollowUp marks overdue, today, upcoming, and ignores terminal statuses", () => {
  const now = new Date("2026-12-18T12:00:00Z");

  assert.equal(classifyFollowUp("2026-12-17", "Applied", now), "overdue");
  assert.equal(classifyFollowUp("2026-12-18", "Interview", now), "today");
  assert.equal(classifyFollowUp("2026-12-20", "Assessment", now), "upcoming");
  assert.equal(classifyFollowUp("2026-12-10", "Offer", now), "none");
  assert.equal(classifyFollowUp("2026-12-10", "Rejected", now), "none");
  assert.equal(classifyFollowUp(null, "Applied", now), "none");
});

test("calculateProgressRate excludes Saved entries", () => {
  const rate = calculateProgressRate({
    Saved: 3,
    Applied: 2,
    Assessment: 1,
    Interview: 1,
    Offer: 0,
    Rejected: 0,
  });
  // Progressed = 2, Submitted = 4 -> 50%
  assert.equal(rate, 50);
  assert.equal(calculateProgressRate({ Saved: 5 }), 0);
});

test("isValidHttpUrl accepts http/https and rejects unsafe protocols", () => {
  assert.equal(isValidHttpUrl(""), true);
  assert.equal(isValidHttpUrl("https://www.frigga.cloud"), true);
  assert.equal(isValidHttpUrl("http://localhost:3000/job"), true);
  assert.equal(isValidHttpUrl("javascript:alert(1)"), false);
  assert.equal(isValidHttpUrl("not-a-url"), false);
});

test("validateApplicationPayload rejects missing company or invalid URL", () => {
  assert.throws(
    () => validateApplicationPayload({ company: "A", role: "Intern" }),
    /Company name/
  );
  assert.throws(
    () =>
      validateApplicationPayload({
        company: "Frigga Cloud",
        role: "SDE Intern",
        jobUrl: "ftp://invalid.link",
      }),
    /Job URL/
  );
});

test("escapeRegex escapes special regex characters safely", () => {
  assert.equal(escapeRegex("C++ (Intern)"), "C\\+\\+ \\(Intern\\)");
  assert.equal(escapeRegex(""), "");
  assert.equal(
    escapeRegex(".*+?^${}()|[]\\"),
    "\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\"
  );
});

test("classifyFollowUp handles exact UTC day boundaries", () => {
  const now = new Date("2026-12-18T12:00:00Z");

  assert.equal(classifyFollowUp("2026-12-17T23:59:59Z", "Applied", now), "overdue");
  assert.equal(classifyFollowUp("2026-12-18T00:00:00Z", "Applied", now), "today");
  assert.equal(classifyFollowUp("2026-12-18T23:59:59Z", "Interview", now), "today");
  assert.equal(classifyFollowUp("2026-12-19T00:01:00Z", "Assessment", now), "upcoming");
});

test("calculateProgressRate handles empty and terminal-only counts", () => {
  assert.equal(calculateProgressRate({}), 0);
  assert.equal(calculateProgressRate({ Offer: 2, Rejected: 2 }), 50);
  assert.equal(calculateProgressRate({ Offer: 3, Rejected: 0 }), 100);
  assert.equal(calculateProgressRate({ Rejected: 4 }), 0);
});

test("validateApplicationPayload enforces upper-bound lengths and trims enums", () => {
  const valid = validateApplicationPayload({
    company: "Frigga Cloud",
    role: "SDE Intern",
    status: "  Interview  ",
    workMode: " Hybrid ",
    priority: " High ",
  });
  assert.equal(valid.status, "Interview");
  assert.equal(valid.workMode, "Hybrid");
  assert.equal(valid.priority, "High");

  assert.throws(
    () => validateApplicationPayload({ company: "A".repeat(81), role: "Intern" }),
    /under 80 characters/
  );
  assert.throws(
    () =>
      validateApplicationPayload({
        company: "Frigga Cloud",
        role: "SDE Intern",
        jobUrl: `https://example.com/${"a".repeat(300)}`,
      }),
    /under 300 characters/
  );
});
