// src/pages/BookingDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function BookingDetail(){
  const { id } = useParams();
  const auth = useAuth();
  const token = auth?.token || auth?.user?.token || localStorage.getItem("token");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(()=> {
    let m = true;
    (async ()=>{
      setLoading(true);
      try {
        const data = await apiFetch(`/api/bookings/${id}`, {}, token);
        if (m) setBooking(data);
      } catch(e) {
        // fallback: try /api/bookings find by id
        try {
          const all = await apiFetch("/api/bookings", {}, token);
          const arr = Array.isArray(all) ? all : (all.bookings||[]);
          const found = arr.find(x=>x._id===id || x.id===id);
          if (m) setBooking(found || null);
        } catch(err) { if(m) setBooking(null); }
      } finally { if(m) setLoading(false); }
    })();
    return ()=> m = false;
  }, [id, token]);

  if (loading) return <div className="p-6">Loading booking...</div>;
  if (!booking) return <div className="p-6">Booking not found.</div>;

  const provider = booking.provider || booking.vendor || booking.providerDetails;

  return (
    <div className="p-6 min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-semibold">Booking #{booking._id || booking.id}</h2>
            <p className="text-sm text-gray-500">{booking.description}</p>
          </div>
          <div className="text-right">
            <div className="text-sm">Status: <span className="font-medium">{booking.status}</span></div>
            <div className="text-xs text-gray-500">{booking.createdAt ? new Date(booking.createdAt).toLocaleString() : ""}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <h4 className="font-semibold">Service & Address</h4>
            <p className="text-sm">{booking.category || booking.service || booking.project}</p>
            <p className="mt-2 text-sm text-gray-600">{booking.address?.line || booking.address || booking.location?.coordinates?.join(", ")}</p>
            <div className="mt-4">
              <h5 className="font-semibold">Preferred Time</h5>
              <p className="text-sm">{booking.preferredTimes ? booking.preferredTimes.join(", ") : booking.confirmedTime || "—"}</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold">Provider</h4>
            {provider ? (
              <div>
                <div className="font-medium">{provider.name || provider.businessName}</div>
                <div className="text-sm text-gray-500">{provider.email || provider.contact}</div>
                <div className="mt-2">
                  <button onClick={()=>nav(`/tracking/${booking._id || booking.id}`)} className="px-3 py-2 bg-sky-600 text-white rounded">Track</button>
                </div>
              </div>
            ) : <div className="text-sm text-gray-500">No provider assigned yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
