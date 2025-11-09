import { useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function SearchProviders() {
  const [service, setService] = useState('Painting');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [radius, setRadius] = useState(5);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const useMyGPS = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLat(coords.latitude.toFixed(6));
        setLng(coords.longitude.toFixed(6));
      },
      err => alert(err.message),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const search = async () => {
    if (!service || !lat || !lng) return alert('Pick service and set location');
    setLoading(true);
    try {
      const params = new URLSearchParams({
        service,
        lat: String(lat),
        lng: String(lng),
        radius: String(radius || 5),
      });
      const res = await fetch(`${API}/api/providers/search?${params}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      alert('Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Search Providers</h1>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <select className="border rounded px-3 py-2" value={service} onChange={e=>setService(e.target.value)}>
          <option>Painting</option>
          <option>Plumbing</option>
          <option>Electrician</option>
          <option>Carpentry</option>
          <option>Cleaning</option>
        </select>

        <input className="border rounded px-3 py-2" placeholder="Lat" value={lat} onChange={e=>setLat(e.target.value)} />
        <input className="border rounded px-3 py-2" placeholder="Lng" value={lng} onChange={e=>setLng(e.target.value)} />
        <input className="border rounded px-3 py-2" type="number" min="1" max="50" placeholder="Radius km" value={radius} onChange={e=>setRadius(e.target.value)} />

        <div className="flex gap-2">
          <button onClick={useMyGPS} className="border rounded px-3 py-2 w-full">📍 GPS</button>
          <button onClick={search} disabled={loading} className="bg-indigo-600 text-white rounded px-3 py-2 w-full">
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>
      </div>

      <div className="mt-4 divide-y">
        {results.length === 0 ? <div className="text-gray-500">No results yet</div> : null}
        {results.map(r => (
          <div key={r.id} className="py-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{r.name}</div>
              <div className="text-sm text-gray-600">{service} • {r.distanceKm} km away</div>
            </div>
            <div className="text-sm">⭐ {Number(r.rating || 0).toFixed(1)}/5</div>
          </div>
        ))}
      </div>
    </div>
  );
}
