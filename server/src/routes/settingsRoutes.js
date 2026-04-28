const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { updateSettings } = require("../controllers/settingsController");

const router = express.Router();

router.use(authMiddleware);
router.put("/", updateSettings);

module.exports = router;
