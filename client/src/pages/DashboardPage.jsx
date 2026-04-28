import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const socketUrl = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

const DashboardPage = () => {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [currentMeeting, setCurrentMeeting] = useState(null);
  const [liveData, setLiveData] = useState({
    transcript: "",
    summary: "",
    actionItems: [],
    sentiment: "neutral",
    entities: []
  });
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const mediaRecorderRef = useRef(null);
  const socketRef = useRef(null);

  const fetchMeetings = async () => {
    const { data } = await api.get("/meetings");
    setMeetings(data.slice(0, 8));
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    socketRef.current = io(socketUrl, { auth: { token } });
    socketRef.current.on("transcript_update", (payload) => setLiveData(payload));
    return () => socketRef.current.disconnect();
  }, []);

  const startMeeting = async () => {
    setLoading(true);
    try {
      const { data: meeting } = await api.post("/meetings", {
        title: `Meeting ${new Date().toLocaleString()}`
      });
      setCurrentMeeting(meeting);
      socketRef.current.emit("join_meeting", { meetingId: meeting._id });

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = async (event) => {
        if (!event.data.size) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = String(reader.result).split(",")[1];
          socketRef.current.emit("audio_chunk", { meetingId: meeting._id, audioBase64: base64 });
        };
        reader.readAsDataURL(event.data);
      };

      recorder.start(3000);
      setRecording(true);
    } finally {
      setLoading(false);
    }
  };

  const stopMeeting = async () => {
    mediaRecorderRef.current?.stop();
    if (currentMeeting?._id) {
      socketRef.current.emit("end_meeting", { meetingId: currentMeeting._id });
    }
    setRecording(false);
    setCurrentMeeting(null);
    await fetchMeetings();
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className="card lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Live Command Center</h2>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2 py-1 text-xs ${recording ? "bg-emerald-600" : "bg-slate-700"}`}>
              REC {recording ? "ON" : "OFF"}
            </span>
            {recording ? (
              <button onClick={stopMeeting} className="rounded-lg bg-red-500 px-3 py-2 text-sm text-white">
                Stop Meeting
              </button>
            ) : (
              <button
                onClick={startMeeting}
                disabled={loading}
                className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-slate-900"
              >
                {loading ? "Starting..." : "Start Meeting"}
              </button>
            )}
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="card min-h-40 bg-slate-950">
            <h3 className="mb-2 text-sm text-slate-400">Live Transcript</h3>
            <p className="text-sm">{liveData.transcript || "No transcript yet..."}</p>
          </div>
          <div className="card min-h-40 bg-slate-950">
            <h3 className="mb-2 text-sm text-slate-400">Auto Summary</h3>
            <p className="text-sm">{liveData.summary || "Summary will appear here..."}</p>
          </div>
          <div className="card bg-slate-950">
            <h3 className="mb-2 text-sm text-slate-400">Action Items</h3>
            <ul className="space-y-1 text-sm">
              {(liveData.actionItems || []).map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </div>
          <div className="card bg-slate-950">
            <h3 className="mb-2 text-sm text-slate-400">Sentiment + Entities</h3>
            <p className="text-sm capitalize">Sentiment: {liveData.sentiment}</p>
            <p className="mt-2 text-sm">Entities: {(liveData.entities || []).join(", ") || "None"}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-semibold">Recent Meetings</h2>
        <div className="space-y-2">
          {meetings.map((m) => (
            <div key={m._id} className="rounded-lg border border-slate-800 p-3">
              <p className="font-medium">{m.title}</p>
              <p className="text-xs text-slate-400">{new Date(m.createdAt).toLocaleString()}</p>
            </div>
          ))}
          {!meetings.length && <p className="text-sm text-slate-400">No meetings yet.</p>}
        </div>
        <p className="mt-4 text-xs text-slate-500">Model: {user?.settings?.model || "gpt-4o-mini"}</p>
      </section>
    </div>
  );
};

export default DashboardPage;
