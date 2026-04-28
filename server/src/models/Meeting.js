const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "Untitled Meeting" },
    transcript: { type: String, default: "" },
    summary: { type: String, default: "" },
    actionItems: [{ type: String }],
    sentiment: { type: String, default: "neutral" },
    entities: [{ type: String }],
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Meeting", meetingSchema);
