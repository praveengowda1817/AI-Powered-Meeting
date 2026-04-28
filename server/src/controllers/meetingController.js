const Meeting = require("../models/Meeting");

const createMeeting = async (req, res) => {
  try {
    const { title } = req.body;
    const meeting = await Meeting.create({
      user: req.user.id,
      title: title || "Untitled Meeting"
    });
    return res.status(201).json(meeting);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create meeting", error: error.message });
  }
};

const updateMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const meeting = await Meeting.findOneAndUpdate({ _id: id, user: req.user.id }, req.body, {
      new: true
    });
    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }
    return res.json(meeting);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update meeting", error: error.message });
  }
};

const listMeetings = async (req, res) => {
  try {
    const { q, from, to } = req.query;
    const query = { user: req.user.id };

    if (q) {
      query.$or = [
        { transcript: { $regex: q, $options: "i" } },
        { summary: { $regex: q, $options: "i" } },
        { title: { $regex: q, $options: "i" } }
      ];
    }

    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) query.createdAt.$lte = new Date(to);
    }

    const meetings = await Meeting.find(query).sort({ createdAt: -1 });
    return res.json(meetings);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch meetings", error: error.message });
  }
};

const getMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ _id: req.params.id, user: req.user.id });
    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }
    return res.json(meeting);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch meeting", error: error.message });
  }
};

module.exports = {
  createMeeting,
  updateMeeting,
  listMeetings,
  getMeeting
};
