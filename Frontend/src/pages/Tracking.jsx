// src/pages/Tracking.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { createSocket, disconnectSocket } from "../lib/socket";
import { useAuth } from "../context/AuthContext";

export default function Tracking(){
  const { id } = useParams(); // booking id
  const auth = useAuth();
  const token = auth?.token || auth?.user?.token || localStorage.getItem("token");
  const [booking, setBooking] = useState(null);
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState("");

  useEffect(()=> {
    const socket = createSocket(token);
    socket.emit("joinBooking", { bookingId: id }); // if server supports rooms
    socket.on("booking:update", data => {
      if (data.bookingId === id) {
        setBooking(data);
        setLocation(data.location);
        setStatus(data.status);
      }
    });
    return () => {
      socket.off("booking:update");
      disconnectSocket();
    };
  }, [id, token]);

  return (
    <div className="p-6 min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-2">Tracking</h2>
        <p className="text-sm text-gray-500 mb-4">Booking: {id}</p>
        <div className="space-y-3">
          <div>Status: <span className="font-medium">{status || "—"}</span></div>
          <div>Last location: {location ? `${location.lat}, ${location.lng}` : "—"}</div>
          {/* You can add a map here (Leaflet / Mapbox) to show location */}
        </div>
      </div>
    </div>
  );
}
