const axios = require("axios");

const aiClient = axios.create({
  baseURL: process.env.AI_SERVICE_URL || "http://localhost:8000",
  timeout: 120000
});

const transcribeAudio = async (audioBase64) => {
  const response = await aiClient.post("/transcribe", { audio_base64: audioBase64 });
  return response.data;
};

const analyzeTranscript = async (transcript, model) => {
  const response = await aiClient.post("/analyze", { transcript, model });
  return response.data;
};

module.exports = { transcribeAudio, analyzeTranscript };
