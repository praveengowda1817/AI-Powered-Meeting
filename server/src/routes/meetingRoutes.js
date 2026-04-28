const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  createMeeting,
  updateMeeting,
  listMeetings,
  getMeeting
} = require("../controllers/meetingController");

const router = express.Router();

router.use(authMiddleware);
router.post("/", createMeeting);
router.get("/", listMeetings);
router.get("/:id", getMeeting);
router.put("/:id", updateMeeting);

module.exports = router;
