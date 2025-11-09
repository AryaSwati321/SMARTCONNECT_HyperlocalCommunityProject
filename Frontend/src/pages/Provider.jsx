// src/pages/Provider.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function ProviderPage() {
  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  // form state
  const [businessName, setBusinessName] = useState("");
  const [categories, setCategories] = useState([]);       // list from admin
  const [selectedCat, setSelectedCat] = useState("");     // <-- single select
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  // load categories + my profile
  useEffect(() => {
    (async () => {
      try {
        const catRes = await axios.get(`${API}/api/categories`, { headers });
        const list = Array.isArray(catRes.data) ? catRes.data : catRes.data.categories;
        setCategories(list || []);
      } catch (e) {
        console.error(e);
      }

      try {
        const me = await axios.get(`${API}/api/providers/me`, { headers });
        if (me.data) {
          setBusinessName(me.data.businessName || "");
          // preselect first category if present
          const firstCatId = Array.isArray(me.data.categories) && me.data.categories.length
            ? me.data.categories[0]?._id || me.data.categories[0]
            : "";
          setSelectedCat(firstCatId || "");
          if (me.data.location?.coordinates?.length === 2) {
            setLng(me.data.location.coordinates[0]);
            setLat(me.data.location.coordinates[1]);
          }
        }
      } catch (e) {
        // no profile yet – ignore
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported in this browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude).toFixed(6));
        setLng(Number(pos.coords.longitude).toFixed(6));
      },
      (err) => alert(err.message || "Unable to get location")
    );
  };

  const save = async () => {
    try {
      const payload = {
        businessName,
        categoryIds: selectedCat ? [selectedCat] : [], // <-- use selectedCat
      };
      // send lat/lng only if both are present
      if (lat !== "" && lng !== "") {
        payload.lat = Number(lat);
        payload.lng = Number(lng);
      }

      await axios.put(`${API}/api/providers/me`, payload, { headers });
      alert("Your profile has been saved ✅");
    } catch (e) {
      alert(e?.response?.data?.msg || e.message || "Save failed");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Vendor Profile</h1>

      {/* Business */}
      <section className="bg-white rounded-xl border p-4">
        <div className="text-sm text-slate-500 mb-2">
          Your public name that customers will see.
        </div>
        <label className="block text-sm font-medium mb-1">Business Name</label>
        <input
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
          placeholder="e.g., Shree Ganesh Plumbing Services"
        />
      </section>

      {/* Category */}
      <section className="bg-white rounded-xl border p-4">
        <div className="text-sm text-slate-500 mb-2">
          Pick the primary category you provide.
        </div>
        <label className="block text-sm font-medium mb-1">Select Category</label>
        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
        >
          <option value="">— Select a category —</option>
          {categories.map((c) => (
            <option key={c._id || c.id} value={c._id || c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <p className="text-xs text-slate-500 mt-2">
          You can add more categories later if needed.
        </p>
      </section>

      {/* Location */}
      <section className="bg-white rounded-xl border p-4">
        <div className="text-sm text-slate-500 mb-2">
          Save your current location so users near you can find you.
        </div>
        <button onClick={setMyLocation} className="border rounded px-3 py-2">
          📍 Set My Location
        </button>
        <div className="text-sm text-slate-600 mt-2">
          lat: {lat || "—"} &nbsp; | &nbsp; lng: {lng || "—"}
        </div>
      </section>

      <div className="flex justify-end">
        <a href="/provider/availability" className="px-3 py-2 border rounded-lg">
  Set Availability
</a>

        <button
          onClick={save}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
        >
          💾 Save Profile
        </button>
      </div>
    </div>
  );
}
