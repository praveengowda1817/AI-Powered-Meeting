import { useEffect, useState } from "react";
import api from "../services/api";

const ArchivePage = () => {
  const [meetings, setMeetings] = useState([]);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/meetings", { params: { q: query, from, to } });
      setMeetings(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 md:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by keyword"
          className="rounded-lg bg-slate-800 px-3 py-2"
        />
        <input value={from} onChange={(e) => setFrom(e.target.value)} type="date" className="rounded-lg bg-slate-800 px-3 py-2" />
        <input value={to} onChange={(e) => setTo(e.target.value)} type="date" className="rounded-lg bg-slate-800 px-3 py-2" />
        <button onClick={fetchMeetings} className="rounded-lg bg-primary px-3 py-2 font-medium text-slate-900">
          Filter
        </button>
      </div>

      <div className="space-y-3">
        {loading && <p>Loading meetings...</p>}
        {meetings.map((meeting) => (
          <article key={meeting._id} className="card">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-semibold">{meeting.title}</h3>
              <p className="text-xs text-slate-400">{new Date(meeting.createdAt).toLocaleString()}</p>
            </div>
            <p className="mb-2 text-sm text-slate-300">{meeting.summary || "No summary yet"}</p>
            <p className="text-xs text-slate-500">{meeting.transcript?.slice(0, 280) || "No transcript yet"}...</p>
          </article>
        ))}
      </div>
    </div>
  );
};

export default ArchivePage;
