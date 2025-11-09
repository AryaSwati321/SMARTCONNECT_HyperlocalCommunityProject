// src/pages/ProviderAvailability.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const DAYS = [
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat" },
  { key: "sun", label: "Sun" },
];

export default function ProviderAvailability() {
  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const [avail, setAvail] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const r = await axios.get(`${API}/api/providers/availability`, { headers });
        // ensure defaults exist for all days
        const base = {};
        DAYS.forEach(d => {
          base[d.key] = {
            enabled: false, start: "10:00", end: "18:00",
            ...(r.data?.[d.key] || {})
          };
        });
        setAvail(base);
      } catch (e) {
        setError(e?.response?.data?.msg || "Failed to load availability");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setRow = (key, patch) =>
    setAvail((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));

  const save = async () => {
    try {
      setSaving(true);
      setError("");
      await axios.put(`${API}/api/providers/availability`, avail, { headers });
      alert("Availability saved ✅");
    } catch (e) {
      setError(e?.response?.data?.msg || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const setDefault = () => {
    const next = { ...avail };
    ["mon","tue","wed","thu","fri","sat"].forEach(d => {
      next[d] = { enabled: true, start: "10:00", end: "18:00" };
    });
    next["sun"] = { enabled: false, start: "10:00", end: "18:00" };
    setAvail(next);
  };

  if (loading) return <div className="p-6">Loading…</div>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Vendor Availability</h1>
        <p className="text-slate-600">Set your weekly working hours.</p>
      </div>

      {!!error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">
          {error}
        </div>
      )}

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-2 text-left">Day</th>
              <th className="p-2 text-left">Enabled</th>
              <th className="p-2 text-left">Start</th>
              <th className="p-2 text-left">End</th>
            </tr>
          </thead>
          <tbody>
            {DAYS.map(({ key, label }) => (
              <tr key={key} className="border-t">
                <td className="p-2">{label}</td>
                <td className="p-2">
                  <input
                    type="checkbox"
                    checked={!!avail[key]?.enabled}
                    onChange={(e) => setRow(key, { enabled: e.target.checked })}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="time"
                    value={avail[key]?.start || "10:00"}
                    onChange={(e) => setRow(key, { start: e.target.value })}
                    className="border rounded px-2 py-1"
                    disabled={!avail[key]?.enabled}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="time"
                    value={avail[key]?.end || "18:00"}
                    onChange={(e) => setRow(key, { end: e.target.value })}
                    className="border rounded px-2 py-1"
                    disabled={!avail[key]?.enabled}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3 justify-end">
        <button onClick={setDefault} className="px-3 py-2 border rounded-lg">
          Set Mon–Sat 10:00–18:00
        </button>
        <button
          onClick={save}
          disabled={saving}
          className="px-4 py-2 rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Availability"}
        </button>
      </div>
    </div>
  );
}
