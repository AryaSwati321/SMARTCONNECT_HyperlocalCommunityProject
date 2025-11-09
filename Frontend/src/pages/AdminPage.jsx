// src/pages/AdminPage.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { Link } from "react-router-dom";
import axios from "axios";

/* ----------------- Small icon set (replace with real icons if desired) ----------------- */
const Icons = {
  Users: () => <span className="text-blue-500">👥</span>,
  Vendors: () => <span className="text-green-500">🏢</span>,
  Services: () => <span className="text-purple-500">🔧</span>,
  Bookings: () => <span className="text-orange-500">📅</span>,
  Dashboard: () => <span className="text-indigo-500">📊</span>,
  Export: () => <span className="text-gray-500">📤</span>,
  Logout: () => <span className="text-red-500">🚪</span>,
  Pending: () => <span className="text-yellow-500">⏳</span>,
  Refresh: () => <span className="text-gray-500">🔄</span>
};

/* ----------------- API wrapper (fallback if apiFetch isn't exported) ----------------- */
function useApiFetch() {
  if (typeof apiFetch === 'function') return apiFetch;
  return async (path, opts = {}) => {
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const token = localStorage.getItem('token');
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    if (token) headers.Authorization = `Bearer ${token}`;
    
    const url = base + path;
    const options = { ...opts, headers };
    
    console.log(`[API] ${opts.method || 'GET'} ${url}`, opts.body ? JSON.parse(opts.body) : '');
    
    const res = await fetch(url, options);
    const text = await res.text();
    let body = text;
    try { body = JSON.parse(text); } catch {}
    
    if (!res.ok) {
      console.error(`[API Error] ${res.status}:`, body);
      throw new Error(body?.msg || body?.message || `HTTP ${res.status} ${res.statusText}`);
    }
    
    console.log(`[API Response]`, body);
    return body;
  };
}

/* ----------------- Page entry/export ----------------- */
export default function AdminPageMain() {
  return <AdminEntry />;
}

export function AdminEntry() {
  const { user } = useAuth();
  if (user && user.role === 'admin') return <AdminDashboard />;
  return <AdminLogin />;
}

/* ----------------- Admin Login ----------------- */
function AdminLogin() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const base = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Login failed');
      if (!data.user || data.user.role !== 'admin') throw new Error('Account is not admin');
      login(data.token, data.user);
    } catch (err) {
      alert(err.message || 'Login error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg border border-slate-100">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl text-white">⚡</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Admin Portal</h2>
          <p className="text-slate-500 mt-1">Sign in to manage platform</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 rounded-xl font-medium disabled:opacity-60"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ----------------- UI atoms ----------------- */
function StatCard({ label, value, icon: Icon, color }) {
  const colorMap = {
    blue: 'from-blue-500 to-cyan-500',
    green: 'from-green-500 to-emerald-500',
    yellow: 'from-amber-500 to-orange-500',
    purple: 'from-purple-500 to-pink-500'
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-sm text-slate-500">{label}</div>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-r ${colorMap[color] || colorMap.blue}`}>
          <Icon />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const config = {
    pending: { label: 'Pending', classes: 'bg-yellow-100 text-yellow-800' },
    verified: { label: 'Verified', classes: 'bg-green-100 text-green-800' },
    blocked: { label: 'Blocked', classes: 'bg-red-100 text-red-800' },
    requested: { label: 'Requested', classes: 'bg-purple-100 text-purple-800' },
    accepted: { label: 'Accepted', classes: 'bg-blue-100 text-blue-800' },
    completed: { label: 'Completed', classes: 'bg-green-100 text-green-800' },
    cancelled: { label: 'Cancelled', classes: 'bg-red-100 text-red-800' }
  }[status] || { label: status ?? '—', classes: 'bg-gray-100 text-gray-800' };

  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.classes}`}>{config.label}</span>;
}

function AdminLink({ label, icon: Icon, onClick }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center gap-3 p-2 rounded-lg border hover:bg-slate-50 text-left"
    >
      <div className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-md">
        {Icon ? <Icon /> : <Icons.Dashboard />}
      </div>
      <div className="text-sm font-medium text-slate-700">{label}</div>
    </button>
  );
}

/* ----------------- Providers Panel ----------------- */
function ProvidersPanel({ fetcher }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { 
    load(); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      
      const res = await fetcher('/api/admin/providers?' + params.toString());
      console.log('Providers response:', res);
      setList(res.data || []);
    } catch (e) {
      console.error('Error loading providers:', e);
      alert(e.message || 'Failed loading providers');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(providerId, status) {
    if (!confirm(`Set provider status to "${status}"?`)) return;
    try {
      const response = await fetcher(`/api/admin/providers/${providerId}/status`, { 
        method: 'PUT',
        body: JSON.stringify({ status }) 
      });
      
      if (response.success) {
        alert(`Provider ${status} successfully`);
        load(); // Refresh the list
      }
    } catch (e) { 
      alert(e.message || 'Status update failed'); 
    }
  }

  return (
    <div>
      <div className="mt-6 bg-white border rounded-xl">
        <div className="flex items-center justify-between p-4">
          <h3 className="font-semibold">Providers Management</h3>
          <div className="flex gap-2">
            <select 
              value={statusFilter} 
              onChange={e => setStatusFilter(e.target.value)} 
              className="border rounded px-3 py-2"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="blocked">Blocked</option>
            </select>
            <button onClick={load} className="border rounded px-3 py-2 flex items-center gap-2">
              <Icons.Refresh /> Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-3 text-left">Business Name</th>
                <th className="p-3 text-left">Contact</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-slate-500">
                    Loading providers...
                  </td>
                </tr>
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-slate-500">
                    No providers found
                  </td>
                </tr>
              ) : list.map(provider => (
                <tr key={provider._id} className="border-t hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    {provider.businessName || 'No business name'}
                  </td>
                  <td className="p-3">
                    <div className="text-sm">
                      <div>{provider.userRef?.name || 'No name'}</div>
                      <div className="text-slate-500">{provider.userRef?.email || 'No email'}</div>
                    </div>
                  </td>
                  <td className="p-3">
                    <StatusBadge status={provider.status} />
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      {provider.status !== 'verified' && (
                        <button
                          onClick={() => updateStatus(provider._id, 'verified')}
                          className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                        >
                          Verify
                        </button>
                      )}
                      {provider.status !== 'blocked' && (
                        <button
                          onClick={() => updateStatus(provider._id, 'blocked')}
                          className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                        >
                          Block
                        </button>
                      )}
                      {provider.status !== 'pending' && (
                        <button
                          onClick={() => updateStatus(provider._id, 'pending')}
                          className="px-3 py-1 bg-yellow-500 text-white rounded text-xs hover:bg-yellow-600"
                        >
                          Set Pending
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ----------------- Bookings Panel ----------------- */
function BookingsPanel({ fetcher }) {
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => { 
    load(); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      
      const res = await fetcher('/api/admin/bookings?' + params.toString());
      setList(res.data || []);
    } catch (e) {
      console.error(e);
      alert(e.message || 'Failed loading bookings');
    } finally {
      setLoading(false);
    }
  }

  async function changeStatus(id, status) {
    if (!confirm(`Change status to "${status}"?`)) return;
    try {
      await fetcher(`/api/admin/bookings/${id}/status`, { 
        method: 'PATCH', 
        body: JSON.stringify({ status }) 
      });
      load();
    } catch (e) {
      alert(e.message || 'Change status failed');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold">Bookings Management</h4>
        <div className="flex items-center gap-2">
          <select 
            value={filter} 
            onChange={e => setFilter(e.target.value)} 
            className="border px-2 py-1 rounded"
          >
            <option value="all">All</option>
            <option value="requested">Requested</option>
            <option value="accepted">Accepted</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button onClick={load} className="px-3 py-1 border rounded flex items-center gap-2">
            <Icons.Refresh /> Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500 py-6 text-center">Loading bookings...</div>
      ) : (
        <div className="overflow-auto border rounded">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="py-2 px-3 text-left">ID</th>
                <th className="py-2 px-3 text-left">User</th>
                <th className="py-2 px-3 text-left">Service</th>
                <th className="py-2 px-3 text-left">Status</th>
                <th className="py-2 px-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map(booking => (
                <tr key={booking._id} className="hover:bg-slate-50 border-t">
                  <td className="py-2 px-3 font-mono">#{String(booking._id).slice(-6)}</td>
                  <td className="py-2 px-3">
                    {booking.userRef?.name || booking.user?.name || 'Unknown User'}
                  </td>
                  <td className="py-2 px-3">
                    {booking.serviceRef?.name || booking.category?.name || 'Unknown Service'}
                  </td>
                  <td className="py-2 px-3">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => changeStatus(booking._id, 'accepted')}
                        className="px-2 py-1 bg-emerald-500 text-white rounded text-xs hover:bg-emerald-600"
                      >
                        Accept
                      </button>
                      <button 
                        onClick={() => changeStatus(booking._id, 'completed')}
                        className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                      >
                        Complete
                      </button>
                      <button 
                        onClick={() => changeStatus(booking._id, 'cancelled')}
                        className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && (
            <div className="text-sm text-slate-500 p-4 text-center">No bookings found</div>
          )}
        </div>
      )}
    </div>
  );
}

/* ----------------- Users Panel ----------------- */
function UsersPanel({ fetcher }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { 
    load(); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetcher('/api/admin/users');
      setList(res.data || []);
    } catch (e) {
      console.error(e);
      alert(e.message || 'Failed loading users');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold">Users Management</h4>
        <div className="text-sm text-slate-500">{list.length} users</div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500 py-4 text-center">Loading users...</div>
      ) : (
        <div className="overflow-auto border rounded">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="py-2 px-3 text-left">Name</th>
                <th className="py-2 px-3 text-left">Email</th>
                <th className="py-2 px-3 text-left">Role</th>
                <th className="py-2 px-3 text-left">Joined</th>
              </tr>
            </thead>
            <tbody>
              {list.map(user => (
                <tr key={user._id} className="hover:bg-slate-50 border-t">
                  <td className="py-2 px-3">{user.name}</td>
                  <td className="py-2 px-3">{user.email}</td>
                  <td className="py-2 px-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                      user.role === 'vendor' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-sm text-slate-500">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && (
            <div className="text-sm text-slate-500 p-4 text-center">No users found</div>
          )}
        </div>
      )}
    </div>
  );
}

/* ----------------- Admin Panels ----------------- */
function AdminPanels() {
  const fetcher = useApiFetch();
  const [tab, setTab] = useState('providers');

  const tabs = [
    { id: 'providers', label: 'Providers', icon: Icons.Vendors },
    { id: 'bookings', label: 'Bookings', icon: Icons.Bookings },
    { id: 'users', label: 'Users', icon: Icons.Users }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      <div className="flex space-x-2 mb-4">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3 py-1 rounded-md text-sm flex items-center gap-2 ${
              tab === id 
                ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' 
                : 'text-slate-600 hover:bg-slate-50 border border-transparent'
            }`}
          >
            <Icon /> {label}
          </button>
        ))}
      </div>

      <div>
        {tab === 'providers' && <ProvidersPanel fetcher={fetcher} />}
        {tab === 'bookings' && <BookingsPanel fetcher={fetcher} />}
        {tab === 'users' && <UsersPanel fetcher={fetcher} />}
      </div>
    </div>
  );
}

/* ----------------- Admin Dashboard ----------------- */
function AdminDashboard() {
  const fetcher = useApiFetch();
  const { logout, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadStats() {
    try {
      setLoading(true);
      const response = await fetcher('/api/admin/stats');
      console.log('Stats response:', response);
      if (response.success) {
        setStats(response.data);
      } else {
        console.error('Failed to load stats:', response.msg);
      }
    } catch (e) {
      console.error('Error loading stats:', e);
    } finally {
      setLoading(false);
    }
  }

  const statCards = [
    { 
      label: 'Total Users', 
      value: stats?.users ?? '—', 
      icon: Icons.Users, 
      color: 'blue' 
    },
    { 
      label: 'Total Providers', 
      value: stats?.providers?.total ?? '—', 
      icon: Icons.Vendors, 
      color: 'green' 
    },
    { 
      label: 'Pending Providers', 
      value: stats?.providers?.pending ?? '—', 
      icon: Icons.Pending, 
      color: 'yellow' 
    },
    { 
      label: 'Total Bookings', 
      value: stats?.bookings ?? '—', 
      icon: Icons.Services, 
      color: 'purple' 
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold">A</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800">Admin Dashboard</h1>
                <div className="text-sm text-slate-500">
                  Welcome back{user?.name ? `, ${user.name}` : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={loadStats}
                className="px-3 py-1.5 rounded-md hover:bg-slate-50 transition-colors text-sm border flex items-center gap-2"
              >
                <Icons.Refresh /> Refresh
              </button>
              <button 
                onClick={logout} 
                className="px-3 py-1.5 rounded-md hover:bg-slate-50 transition-colors text-sm border flex items-center gap-2"
              >
                <Icons.Logout /> Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, index) => (
            <StatCard
              key={index}
              label={card.label}
              value={loading ? '—' : card.value}
              icon={card.icon}
              color={card.color}
            />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main Content */}
          <section className="xl:col-span-2 space-y-6">
            {/* Recent Bookings */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Recent Bookings</h3>
                <button 
                  onClick={loadStats}
                  className="text-sm px-3 py-1 rounded-md border hover:bg-slate-50 flex items-center gap-2"
                >
                  <Icons.Refresh /> Reload
                </button>
              </div>

              {stats?.recentBookings?.length ? (
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-600 border-b">
                        <th className="py-2 px-3">Booking ID</th>
                        <th className="py-2 px-3">User</th>
                        <th className="py-2 px-3">Service</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentBookings.map(booking => (
                        <tr key={booking._id} className="hover:bg-slate-50 border-b">
                          <td className="py-2 px-3 font-mono">#{String(booking._id).slice(-6)}</td>
                          <td className="py-2 px-3">
                            {booking.userRef?.name || booking.user?.name || 'Unknown User'}
                          </td>
                          <td className="py-2 px-3">
                            {booking.serviceRef?.name || booking.category?.name || 'Unknown Service'}
                          </td>
                          <td className="py-2 px-3">
                            <StatusBadge status={booking.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center text-slate-500">
                  {loading ? 'Loading...' : 'No recent bookings'}
                </div>
              )}
            </div>

            {/* Management Panels */}
            <AdminPanels />
          </section>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h4 className="font-semibold mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <AdminLink 
                  label="Manage Providers" 
                  icon={Icons.Vendors}
                  onClick={() => window.scrollTo({ top: document.querySelector('.admin-panels')?.offsetTop, behavior: 'smooth' })}
                />
                <AdminLink 
                  label="View Bookings" 
                  icon={Icons.Bookings}
                  onClick={() => window.scrollTo({ top: document.querySelector('.admin-panels')?.offsetTop, behavior: 'smooth' })}
                />
                <AdminLink 
                  label="User Management" 
                  icon={Icons.Users}
                  onClick={() => window.scrollTo({ top: document.querySelector('.admin-panels')?.offsetTop, behavior: 'smooth' })}
                />
                <AdminLink 
                  label="Export Data" 
                  icon={Icons.Export}
                  onClick={() => alert('Export feature coming soon!')}
                />
                <Link
                  to="/admin/services"
                  className="w-full flex items-center gap-3 p-2 rounded-lg border hover:bg-slate-50 text-left"
                >
                  <div className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-md">
                    <Icons.Services />
                  </div>
                  <div className="text-sm font-medium text-slate-700">Add / Manage Services</div>
                </Link>
              </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h4 className="font-semibold mb-3">System Status</h4>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>API</span>
                  <span className="text-green-500">✓ Online</span>
                </div>
                <div className="flex justify-between">
                  <span>Database</span>
                  <span className="text-green-500">✓ Connected</span>
                </div>
                <div className="flex justify-between">
                  <span>Server</span>
                  <span className="text-green-500">✓ Running</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}