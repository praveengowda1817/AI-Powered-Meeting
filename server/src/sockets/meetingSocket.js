const jwt = require("jsonwebtoken");
const Meeting = require("../models/Meeting");
const User = require("../models/User");
const { transcribeAudio, analyzeTranscript } = require("../services/aiService");

const registerMeetingSocket = (io) => {
  io.use((socket, next) => {
    try {
      const { token } = socket.handshake.auth;
      if (!token) return next(new Error("Unauthorized"));
      const user = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = user;
      return next();
    } catch (error) {
      return next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("join_meeting", ({ meetingId }) => {
      socket.join(meetingId);
    });

    socket.on("audio_chunk", async ({ meetingId, audioBase64 }) => {
      if (!meetingId || !audioBase64) return;
      try {
        const meeting = await Meeting.findOne({ _id: meetingId, user: socket.user.id });
        if (!meeting) return;

        const transcription = await transcribeAudio(audioBase64);
        const textChunk = transcription.text || "";
        if (!textChunk.trim()) return;

        meeting.transcript = `${meeting.transcript} ${textChunk}`.trim();

        const user = await User.findById(socket.user.id);
        const model = user?.settings?.model || "gpt-4o-mini";
        const analysis = await analyzeTranscript(meeting.transcript, model);

        meeting.summary = analysis.summary || meeting.summary;
        meeting.actionItems = analysis.action_items || meeting.actionItems;
        meeting.sentiment = analysis.sentiment || meeting.sentiment;
        meeting.entities = analysis.entities || meeting.entities;
        await meeting.save();

        io.to(meetingId).emit("transcript_update", {
          transcript: meeting.transcript,
          summary: meeting.summary,
          actionItems: meeting.actionItems,
          sentiment: meeting.sentiment,
          entities: meeting.entities
        });
      } catch (error) {
        socket.emit("meeting_error", { message: error.message });
      }
    });

    socket.on("end_meeting", async ({ meetingId }) => {
      try {
        await Meeting.findOneAndUpdate(
          { _id: meetingId, user: socket.user.id },
          { endedAt: new Date() }
        );
      } catch (error) {
        socket.emit("meeting_error", { message: error.message });
      }
    });
  });
};

module.exports = registerMeetingSocket;
