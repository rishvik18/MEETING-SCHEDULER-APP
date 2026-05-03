const express = require("express");
const { body } = require("express-validator");
const {
  createMeeting,
  getMeetings,
  updateMeeting,
  deleteMeeting,
  joinMeetingByCode,
} = require("../controllers/meetingController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getMeetings);
router.post(
  "/",
  [
    body("title").notEmpty().withMessage("Title is required"),
    body("date").notEmpty().withMessage("Date is required"),
    body("time").notEmpty().withMessage("Time is required"),
  ],
  createMeeting
);
router.put("/:id", updateMeeting);
router.delete("/:id", deleteMeeting);
router.post(
  "/join",
  [body("joinCode").notEmpty().withMessage("Join code is required")],
  joinMeetingByCode
);

module.exports = router;
