import { useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const SettingsPage = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    model: user?.settings?.model || "gpt-4o-mini",
    slackWebhook: user?.settings?.slackWebhook || ""
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const save = async () => {
    setSaving(true);
    setMessage("");
    try {
      const { data } = await api.put("/settings", form);
      setUser(data);
      setMessage("Settings updated");
    } catch {
      setMessage("Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card max-w-2xl space-y-4">
      <h2 className="text-lg font-semibold">Core Parameters</h2>
      <label className="block">
        <span className="mb-1 block text-sm text-slate-400">Profile Name</span>
        <input
          className="w-full rounded-lg bg-slate-800 px-3 py-2"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-slate-400">AI Model</span>
        <select
          className="w-full rounded-lg bg-slate-800 px-3 py-2"
          value={form.model}
          onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
        >
          <option value="gpt-4o">GPT-4</option>
          <option value="gpt-3.5-turbo">GPT-3.5</option>
          <option value="gpt-4o-mini">GPT-4o Mini</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-slate-400">Slack Webhook (Mock Integration)</span>
        <input
          className="w-full rounded-lg bg-slate-800 px-3 py-2"
          value={form.slackWebhook}
          onChange={(e) => setForm((p) => ({ ...p, slackWebhook: e.target.value }))}
        />
      </label>
      <button onClick={save} className="rounded-lg bg-primary px-3 py-2 font-medium text-slate-900">
        {saving ? "Saving..." : "Save Settings"}
      </button>
      {message && <p className="text-sm text-slate-300">{message}</p>}
    </div>
  );
};

export default SettingsPage;
