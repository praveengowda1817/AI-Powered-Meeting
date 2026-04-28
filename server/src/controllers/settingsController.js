const User = require("../models/User");

const updateSettings = async (req, res) => {
  try {
    const { name, model, slackWebhook } = req.body;
    let user = await User.findById(req.user.id);
    if (!user) {
      user = await User.create({
        _id: req.user.id,
        name: "Guest User",
        email: "guest@cognitive.ai",
        password: "guest-mode-password"
      });
    }

    if (name) user.name = name;
    if (typeof model === "string") user.settings.model = model;
    if (typeof slackWebhook === "string") user.settings.slackWebhook = slackWebhook;

    await user.save();
    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      settings: user.settings
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update settings", error: error.message });
  }
};

module.exports = { updateSettings };
