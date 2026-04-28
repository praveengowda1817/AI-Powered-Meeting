import base64
import json
import os
import tempfile
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from openai import OpenAI
from pydantic import BaseModel

load_dotenv()

app = FastAPI(title="Cognitive AI Service")
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


class TranscribeRequest(BaseModel):
  audio_base64: str


class AnalyzeRequest(BaseModel):
  transcript: str
  model: str = "gpt-4o-mini"


def safe_json_load(text: str):
  try:
    return json.loads(text)
  except json.JSONDecodeError:
    return {
      "summary": text[:300],
      "action_items": [],
      "sentiment": "neutral",
      "entities": [],
    }


@app.get("/health")
def health():
  return {"ok": True, "service": "ai-service"}


@app.post("/transcribe")
def transcribe_audio(payload: TranscribeRequest):
  if not payload.audio_base64:
    raise HTTPException(status_code=400, detail="audio_base64 is required")

  if not os.getenv("OPENAI_API_KEY"):
    return {"text": "Transcription unavailable without OPENAI_API_KEY."}

  try:
    audio_bytes = base64.b64decode(payload.audio_base64)
    with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as temp:
      temp.write(audio_bytes)
      temp_path = temp.name

    with open(temp_path, "rb") as audio_file:
      result = client.audio.transcriptions.create(
        model=os.getenv("WHISPER_MODEL", "gpt-4o-mini-transcribe"),
        file=audio_file,
      )
    os.remove(temp_path)
    return {"text": result.text}
  except Exception as e:
    raise HTTPException(status_code=500, detail=f"Transcription failed: {e}")


@app.post("/analyze")
def analyze_text(payload: AnalyzeRequest):
  if not payload.transcript:
    raise HTTPException(status_code=400, detail="transcript is required")

  if not os.getenv("OPENAI_API_KEY"):
    return {
      "summary": payload.transcript[:280],
      "action_items": [],
      "sentiment": "neutral",
      "entities": [],
    }

  prompt = """
You are an AI meeting intelligence assistant.
Return strict JSON with keys:
- summary (string)
- action_items (array of strings)
- sentiment (positive|neutral|negative)
- entities (array of strings: people/org names)
"""

  try:
    response = client.chat.completions.create(
      model=payload.model or os.getenv("OPENAI_CHAT_MODEL", "gpt-4o-mini"),
      temperature=0.2,
      messages=[
        {"role": "system", "content": prompt},
        {"role": "user", "content": payload.transcript},
      ],
      response_format={"type": "json_object"},
    )
    content = response.choices[0].message.content
    data = safe_json_load(content)
    if not isinstance(data.get("action_items", []), list):
      data["action_items"] = []
    if not isinstance(data.get("entities", []), list):
      data["entities"] = []
    return data
  except Exception as e:
    raise HTTPException(status_code=500, detail=f"Analysis failed: {e}")
