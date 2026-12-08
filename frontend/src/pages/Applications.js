import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';
import { apiError } from '../auth';

const STATUS_STYLE = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-200 text-gray-600',
};

function Applications() {
  const [applications, setApplications] = useState(null);
  const [filter, setFilter] = useState('pending');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/applications')
      .then(({ data }) => setApplications(data))
      .catch((err) => {
        setError(apiError(err, 'Could not load applications.'));
        setApplications([]);
      });
  }, []);

  const decide = async (app, status) => {
    setError('');
    try {
      const { data } = await api.patch(`/api/applications/${app._id}/status`, { status });
      setApplications((apps) => apps.map((a) => (a._id === app._id ? { ...a, status: data.status, decidedAt: data.decidedAt } : a)));
    } catch (err) {
      setError(apiError(err, 'Could not update the application.'));
    }
  };

  const shown = (applications || []).filter((a) => filter === 'all' || a.status === filter);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl font-semibold">Applications</h2>
          <div className="flex gap-2">
            {['pending', 'approved', 'rejected', 'all'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-sm capitalize ${filter === f ? 'bg-green-600 text-white' : 'bg-white border'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-red-600 mb-4">{error}</p>}
        {applications === null && <p className="text-gray-500">Loading…</p>}
        {applications && shown.length === 0 && <p className="text-gray-600">No {filter === 'all' ? '' : filter} applications.</p>}

        {shown.map((app) => (
          <div key={app._id} className="border p-4 rounded-lg shadow bg-white mb-4">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-semibold text-lg">{app.applicant?.name || 'Deleted user'}</p>
                {app.applicant?.email && (
                  <a href={`mailto:${app.applicant.email}`} className="text-sm text-green-700 underline">
                    {app.applicant.email}
                  </a>
                )}
                <p className="text-sm text-gray-600 mt-1">
                  For <strong>{app.listing?.title || 'a deleted listing'}</strong>
                  {app.listing?.city ? ` · ${app.listing.city}` : ''} · applied {new Date(app.createdAt).toLocaleDateString()}
                </p>
                {app.moveInDate && <p className="text-sm text-gray-600">Move-in: {new Date(app.moveInDate).toLocaleDateString()}</p>}
                {app.message && <p className="text-sm text-gray-700 mt-2 italic">“{app.message}”</p>}
              </div>
              <span className={`self-start px-3 py-1 rounded-full text-sm capitalize ${STATUS_STYLE[app.status]}`}>{app.status}</span>
            </div>
            {app.status === 'pending' && (
              <div className="flex gap-3 mt-3">
                <button onClick={() => decide(app, 'approved')} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
                  Approve
                </button>
                <button onClick={() => decide(app, 'rejected')} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Applications;
