import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  createApplication,
  deleteApplication,
  getApplication,
  getApplicationStats,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from "../controllers/applicationController.js";

const router = Router();

// Keep /stats before /:id so Express doesn't treat "stats" as an ObjectId
router.get("/stats", asyncHandler(getApplicationStats));

router
  .route("/")
  .get(asyncHandler(listApplications))
  .post(asyncHandler(createApplication));

router
  .route("/:id")
  .get(asyncHandler(getApplication))
  .put(asyncHandler(updateApplication))
  .delete(asyncHandler(deleteApplication));

router.patch("/:id/status", asyncHandler(updateApplicationStatus));

export default router;
