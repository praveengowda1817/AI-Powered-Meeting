const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { analyzeTranscript } = require("../services/aiService");

const router = express.Router();

router.use(authMiddleware);

router.post("/analyze", async (req, res) => {
  try {
    const { transcript, model } = req.body;
    if (!transcript) {
      return res.status(400).json({ message: "Transcript is required" });
    }
    const result = await analyzeTranscript(transcript, model);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: "AI analysis failed", error: error.message });
  }
});

module.exports = router;
