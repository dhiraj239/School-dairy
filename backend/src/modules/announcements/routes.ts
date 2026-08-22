import { Router } from "express";
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  markAsRead,
  getReadStatuses,
} from "./controller.js";
import { authenticateToken } from "../../middleware/auth.js";
const router = Router();
router.use(authenticateToken);
router.get("/", getAnnouncements);
router.post("/", createAnnouncement);
router.get("/read-statuses", getReadStatuses);
router.put("/:id", updateAnnouncement);
router.delete("/:id", deleteAnnouncement);
router.post("/:id/read", markAsRead);
export { router as announcementRoutes };
