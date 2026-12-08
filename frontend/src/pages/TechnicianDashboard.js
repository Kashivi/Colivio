import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { apiError, firstName, getUser, logout } from '../auth';

const STATUS_STYLE = {
  Pending: 'bg-yellow-500',
  'In Progress': 'bg-blue-500',
  Resolved: 'bg-green-500',
  Rejected: 'bg-red-500',
};

export default function TechnicianDashboard() {
  const navigate = useNavigate();
  const user = getUser();
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/api/maintenance');
      setRequests(data);
    } catch (err) {
      setError(apiError(err, 'Could not load service requests.'));
      setRequests([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // action: accept | reject | resolve
  const act = async (id, action) => {
    setBusy(id);
    setError('');
    try {
      const { data } = await api.patch(`/api/maintenance/${id}/${action}`);
      // The response is not populated, so only take the fields that changed.
      setRequests((rs) =>
        rs.map((r) =>
          r._id === id
            ? { ...r, status: data.status, resolvedAt: data.resolvedAt, assignedTo: data.assignedTo ? { _id: data.assignedTo } : null }
            : r
        )
      );
    } catch (err) {
      setError(apiError(err, 'Could not update the request.'));
      load();
    } finally {
      setBusy(null);
    }
  };

  const list = requests || [];
  const mine = (r) => String(r.assignedTo?._id || r.assignedTo || '') === String(user?.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white py-4 px-6 text-xl font-semibold shadow flex justify-between items-center">
        <span>Colivio Technician Dashboard</span>
        <span className="flex items-center gap-4 text-sm">
          Welcome, {firstName(user)}{user?.skill ? ` (${user.skill})` : ''}
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="border border-white rounded-full px-3 py-1 hover:bg-white hover:text-green-700"
          >
            Log out
          </button>
        </span>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          ['Open requests', list.filter((r) => r.status === 'Pending' && !r.assignedTo).length],
          ['Assigned to me', list.filter((r) => mine(r) && r.status === 'In Progress').length],
          ['Resolved by me', list.filter((r) => mine(r) && r.status === 'Resolved').length],
          ['Total visible', list.length],
        ].map(([label, n]) => (
          <div key={label} className="bg-white p-4 rounded-xl shadow border">
            <div className="text-sm text-gray-500">{label}</div>
            <div className="text-2xl font-bold">{n}</div>
          </div>
        ))}
      </div>

      <div className="px-6">
        <div className="flex items-center justify-between mb-3 mt-6">
          <div className="text-lg font-semibold">Service Requests</div>
          <button onClick={load} className="text-sm text-green-700 underline">Refresh</button>
        </div>
        {error && <p className="text-red-600 mb-3">{error}</p>}
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100 text-gray-600 text-sm">
              <tr>
                <th className="text-left px-6 py-3">Resident</th>
                <th className="text-left px-6 py-3">Issue</th>
                <th className="text-left px-6 py-3">Place</th>
                <th className="text-left px-6 py-3">Priority</th>
                <th className="text-left px-6 py-3">Status</th>
                <th className="text-left px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests === null && (
                <tr><td colSpan={6} className="px-6 py-6 text-center text-gray-500">Loading…</td></tr>
              )}
              {requests?.length === 0 && (
                <tr><td colSpan={6} className="px-6 py-6 text-center text-gray-500">No service requests right now.</td></tr>
              )}
              {list.map((req) => (
                <tr key={req._id} className="border-t text-sm align-top">
                  <td className="px-6 py-3">{req.requester?.name || '—'}</td>
                  <td className="px-6 py-3">
                    <div className="font-medium">{req.issue}</div>
                    {req.description && <div className="text-gray-500">{req.description}</div>}
                    <div className="text-xs text-gray-400 capitalize">{req.category} · {new Date(req.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-3">{req.listing ? `${req.listing.title}, ${req.listing.area || req.listing.city}` : '—'}</td>
                  <td className="px-6 py-3 capitalize">{req.priority}</td>
                  <td className="px-6 py-3">
                    <span className={`px-3 py-1 rounded-full text-white text-xs font-medium ${STATUS_STYLE[req.status]}`}>{req.status}</span>
                  </td>
                  <td className="px-6 py-3 whitespace-nowrap">
                    {req.status === 'Pending' && !req.assignedTo && (
                      <>
                        <button disabled={busy === req._id} className="text-green-600 hover:underline mr-3" onClick={() => act(req._id, 'accept')}>Accept</button>
                        <button disabled={busy === req._id} className="text-red-600 hover:underline" onClick={() => act(req._id, 'reject')}>Reject</button>
                      </>
                    )}
                    {req.status === 'In Progress' && mine(req) && (
                      <button disabled={busy === req._id} className="text-blue-600 hover:underline" onClick={() => act(req._id, 'resolve')}>Mark resolved</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-center text-gray-500 text-xs mt-10 mb-4">
        © {new Date().getFullYear()} Colivio | Helping Women Find Safe & Comfortable Homes
      </div>
    </div>
  );
}
