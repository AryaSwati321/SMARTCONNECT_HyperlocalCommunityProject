import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/** A self-contained Leaflet modal that mounts the map only when open */
function MapPickerModal({ open, lat, lng, onClose, onPick }) {
  const mapDivRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    // Mount map NEW each time modal opens -> no size/invalidate problems
    const startLat = Number(lat) || 18.5204; // Pune default
    const startLng = Number(lng) || 73.8567;

    const map = L.map(mapDivRef.current, { center: [startLat, startLng], zoom: 12 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const marker = L.marker([startLat, startLng], { draggable: true }).addTo(map);

    map.on('click', (e) => marker.setLatLng(e.latlng));

    // store refs for pick handler + cleanup
    mapRef.current = map;
    markerRef.current = marker;

    // Cleanup on close/unmount
    return () => {
      map.off();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  const pick = () => {
    const pos = markerRef.current.getLatLng();
    onPick({ lat: Number(pos.lat.toFixed(6)), lng: Number(pos.lng.toFixed(6)) });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-[95vw] max-w-3xl h-[78vh] p-3 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">Select Location</h2>
          <button onClick={onClose} className="px-3 py-1 border rounded">✕ Close</button>
        </div>
        {/* Give the map a real height */}
        <div className="flex-1">
          <div ref={mapDivRef} className="h-full w-full rounded overflow-hidden" />
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <button onClick={pick} className="px-4 py-2 bg-indigo-600 text-white rounded">
            Use this location
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UserProfile() {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    defaultAddress: '',
    lat: '',
    lng: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const token = localStorage.getItem('token');

  const apiFetch = async (path, opts = {}) => {
    const res = await fetch(`${API_BASE}/api${path}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(opts.headers || {}),
        Authorization: token ? `Bearer ${token}` : '',
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || data.msg || 'Request failed');
    return data;
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await apiFetch('/user/me');
        setForm({
          fullName: me?.fullName ?? '',
          phone: me?.phone ?? '',
          defaultAddress: me?.defaultAddress ?? '',
          lat: me?.location?.coordinates?.[1] ?? '',
          lng: me?.location?.coordinates?.[0] ?? '',
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const setMyLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setForm(f => ({
        ...f,
        lat: coords.latitude.toFixed(6),
        lng: coords.longitude.toFixed(6),
      })),
      (err) => alert(err.message),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        defaultAddress: form.defaultAddress.trim(),
      };
      if (form.lat && form.lng) {
        payload.lat = Number(form.lat);
        payload.lng = Number(form.lng);
      }
      const saved = await apiFetch('/user/me', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setForm(f => ({
        ...f,
        fullName: saved.fullName ?? f.fullName,
        phone: saved.phone ?? f.phone,
        defaultAddress: saved.defaultAddress ?? f.defaultAddress,
        lat: saved?.location?.coordinates?.[1] ?? f.lat,
        lng: saved?.location?.coordinates?.[0] ?? f.lng,
      }));
      alert('Profile saved ✅');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!token) return <div className="p-6">Please log in to edit your profile.</div>;
  if (loading) return <div className="p-6">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">User Profile</h1>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Full Name</label>
          <input
            name="fullName"
            value={form.fullName}
            onChange={onChange}
            className="w-full border rounded px-3 py-2"
            placeholder="Your name"
            required
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Phone</label>
          <input
            name="phone"
            value={form.phone}
            onChange={onChange}
            className="w-full border rounded px-3 py-2"
            placeholder="+91 9xxxxxxxxx"
            required
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Default Address</label>
          <textarea
            name="defaultAddress"
            value={form.defaultAddress}
            onChange={onChange}
            className="w-full border rounded px-3 py-2"
            rows={3}
            placeholder="House, street, area"
            required
          />
        </div>

        <div className="border rounded p-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={setMyLocation} className="px-3 py-2 border rounded">
              📍 Use My GPS
            </button>
            <button type="button" onClick={() => setMapOpen(true)} className="px-3 py-2 border rounded">
              🗺️ Pick on Map
            </button>
            <span className="text-sm text-gray-600">Save GPS to find nearby providers.</span>
          </div>
          <div className="text-sm text-gray-700">
            lat: {form.lat || '—'} &nbsp; | &nbsp; lng: {form.lng || '—'}
          </div>
        </div>

        <button className="bg-indigo-600 text-white px-4 py-2 rounded disabled:opacity-60" disabled={saving}>
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
      <div className="mt-6">
  <Link to="/search" className="text-indigo-600 underline">Find providers near me →</Link>
</div>

      <MapPickerModal
        open={mapOpen}
        lat={form.lat}
        lng={form.lng}
        onClose={() => setMapOpen(false)}
        onPick={({ lat, lng }) => setForm(f => ({ ...f, lat, lng }))}
      />
    </div>
  );
}
