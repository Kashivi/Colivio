import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Home, Bed, Plus, User, Heart, Sparkles, CheckCircle, AlertTriangle, Wrench, X, ArrowLeft, LogOut, Clock, List } from 'lucide-react';
import api from '../api';
import { apiError, firstName, getUser, logout } from '../auth';

const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';

const timeAgo = (date) => {
  const s = Math.max(0, (Date.now() - new Date(date)) / 1000);
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} hours ago`;
  return `${Math.round(s / 86400)} days ago`;
};

const STATUS_BADGE = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-600',
};
const PRIORITY_BADGE = { high: 'bg-red-100 text-red-700', medium: 'bg-yellow-100 text-yellow-700', low: 'bg-blue-100 text-blue-700' };

const SellerDashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showInterestedUsers, setShowInterestedUsers] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const [listings, applications, requests, technicians] = await Promise.all([
        api.get('/api/listings', { params: { mine: true } }),
        api.get('/api/applications'),
        api.get('/api/maintenance'),
        api.get('/api/users/technicians'),
      ]);
      setData({
        listings: listings.data,
        applications: applications.data,
        requests: requests.data,
        technicians: technicians.data,
      });
    } catch (err) {
      setError(apiError(err, 'Could not load your dashboard.'));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const decide = async (app, status) => {
    try {
      await api.patch(`/api/applications/${app._id}/status`, { status });
      await load();
    } catch (err) {
      alert(apiError(err, 'Could not update the application.'));
    }
  };

  const assignTechnician = async (technician) => {
    try {
      const { data: updated } = await api.patch(`/api/maintenance/${selectedRequest._id}/assign`, { technician: technician._id });
      setData((d) => ({ ...d, requests: d.requests.map((r) => (r._id === updated._id ? updated : r)) }));
      setSelectedRequest(null);
    } catch (err) {
      alert(apiError(err, 'Could not assign the technician.'));
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          {error ? (
            <>
              <p className="text-red-600 mb-4">{error}</p>
              <button onClick={load} className="bg-green-600 text-white px-4 py-2 rounded-xl">Retry</button>
            </>
          ) : (
            <>
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-4 animate-spin">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <p className="text-gray-600 text-lg">Loading dashboard...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  const active = data.listings.filter((l) => l.status === 'active');
  const totalBeds = active.reduce((s, l) => s + (l.totalBeds || 0), 0);
  const bedsAvailable = active.reduce((s, l) => s + (l.availableBeds || 0), 0);
  const pending = data.applications.filter((a) => a.status === 'pending');
  const openRequests = data.requests.filter((r) => r.status === 'Pending' || r.status === 'In Progress');
  const title = data.listings.length === 1 ? data.listings[0].title : `${firstName(user)}'s Properties`;

  if (showInterestedUsers) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <div className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center space-x-4">
            <button
              onClick={() => setShowInterestedUsers(false)}
              className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center"
              aria-label="Back"
            >
              <ArrowLeft className="h-5 w-5 text-white" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-green-700">Interested Users</h1>
              <p className="text-sm text-gray-500">{pending.length} pending applications to your properties</p>
            </div>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-6 py-8 grid gap-6">
          {pending.length === 0 && <p className="text-gray-600 text-center">No pending applications right now.</p>}
          {pending.map((app) => (
            <div key={app._id} className="bg-white/80 rounded-2xl p-6 shadow-xl border border-white/50">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {initials(app.applicant?.name)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{app.applicant?.name}</h3>
                    <p className="text-gray-600">{app.applicant?.email}</p>
                    <p className="text-sm text-gray-500">For {app.listing?.title} · {timeAgo(app.createdAt)}</p>
                    {app.message && <p className="text-sm text-gray-700 italic mt-1">“{app.message}”</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <a href={`mailto:${app.applicant?.email}`} className="border border-green-600 text-green-700 px-4 py-2 rounded-xl">Contact</a>
                  <button onClick={() => decide(app, 'approved')} className="bg-green-600 text-white px-4 py-2 rounded-xl">Approve</button>
                  <button onClick={() => decide(app, 'rejected')} className="bg-red-500 text-white px-4 py-2 rounded-xl">Reject</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">colivio</h1>
              <p className="text-sm text-gray-500">Seller Dashboard</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <span className="text-gray-700 font-medium">Welcome, {firstName(user)}!</span>
            </div>
            <button onClick={() => navigate('/listings')} className="border border-green-600 text-green-700 font-semibold px-4 py-2 rounded-2xl flex items-center space-x-2">
              <List className="h-4 w-4" /><span>My Listings</span>
            </button>
            <button onClick={() => navigate('/upload-listing')} className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold px-4 py-2 rounded-2xl flex items-center space-x-2">
              <Plus className="h-4 w-4" /><span>Add Listing</span>
            </button>
            <button onClick={handleLogout} className="p-2 rounded-xl text-gray-600 hover:bg-gray-100" aria-label="Log out" title="Log out">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl mb-6 shadow-2xl">
            <Home className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-4xl font-bold text-gray-800 mb-2">{title}</h2>
          <p className="text-xl text-gray-600">Manage your property and tenant applications</p>
          {data.listings.length === 0 && (
            <p className="mt-4 text-gray-600">
              You have no listings yet.{' '}
              <button onClick={() => navigate('/upload-listing')} className="text-green-700 underline font-semibold">Add your first listing</button>{' '}
              to start receiving applications.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <DashboardCard icon={<Home className="h-8 w-8" />} label="Active Listings" value={active.length} color="from-blue-500 to-purple-600" />
          <DashboardCard icon={<Bed className="h-8 w-8" />} label="Beds Available" value={`${bedsAvailable}/${totalBeds}`} color="from-emerald-500 to-teal-600" />
          <DashboardCard
            icon={<Users className="h-8 w-8" />}
            label="Pending Applications"
            value={pending.length}
            color="from-orange-500 to-red-600"
            onClick={() => setShowInterestedUsers(true)}
            clickable
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Applications */}
          <div className="bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Recent Applications</h3>
              </div>
              <button onClick={() => navigate('/applications')} className="text-sm text-green-700 underline">View all</button>
            </div>
            <div className="space-y-4">
              {data.applications.length === 0 && (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No applications yet</p>
                </div>
              )}
              {data.applications.slice(0, 5).map((app) => (
                <div key={app._id} className="bg-white/70 rounded-2xl p-4 border border-white/30 flex items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {initials(app.applicant?.name)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{app.applicant?.name}</p>
                      <p className="text-sm text-gray-500">{app.listing?.title} · {timeAgo(app.createdAt)}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 capitalize ${STATUS_BADGE[app.status]}`}>
                    {app.status === 'approved' && <CheckCircle className="h-3 w-3" />}
                    {app.status === 'rejected' && <AlertTriangle className="h-3 w-3" />}
                    {app.status === 'pending' && <Clock className="h-3 w-3" />}
                    <span>{app.status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Service Requests */}
          <div className="bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl flex items-center justify-center">
                <Wrench className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Service Requests</h3>
            </div>
            <div className="space-y-4">
              {openRequests.length === 0 && <p className="text-gray-500 text-center py-8">No open service requests from your tenants.</p>}
              {openRequests.map((request) => (
                <div key={request._id} className="bg-white/70 rounded-2xl p-4 border border-white/30">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="font-semibold text-gray-800">{request.issue}</h4>
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium capitalize ${PRIORITY_BADGE[request.priority]}`}>{request.priority}</span>
                    <span className="px-2 py-1 rounded-lg text-xs bg-gray-100 text-gray-700">{request.status}</span>
                  </div>
                  {request.description && <p className="text-sm text-gray-600 mb-2">{request.description}</p>}
                  <p className="text-xs text-gray-500">
                    {request.requester?.name} · {request.listing?.title} · {request.category} · {timeAgo(request.createdAt)}
                  </p>
                  {request.assignedTo && (
                    <p className="text-sm text-green-600 font-medium mt-2">
                      Assigned to: {request.assignedTo.name}{request.assignedTo.skill ? ` (${request.assignedTo.skill})` : ''}
                    </p>
                  )}
                  <button
                    onClick={() => setSelectedRequest(request)}
                    className={`mt-3 w-full py-2 px-4 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 text-white ${
                      request.assignedTo ? 'bg-gradient-to-r from-blue-500 to-indigo-600' : 'bg-gradient-to-r from-orange-500 to-red-600'
                    }`}
                  >
                    <Wrench className="h-4 w-4" />
                    <span>{request.assignedTo ? 'Reassign Technician' : 'Assign Technician'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {selectedRequest && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Assign Technician</h3>
              <button onClick={() => setSelectedRequest(null)} className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-4 p-4 bg-gray-50 rounded-2xl">
              <h4 className="font-semibold text-gray-800">{selectedRequest.issue}</h4>
              <p className="text-sm text-gray-600">{selectedRequest.description}</p>
            </div>
            {data.technicians.length === 0 && <p className="text-gray-600">No technicians have registered yet.</p>}
            <div className="space-y-3">
              {data.technicians.map((t) => (
                <button
                  key={t._id}
                  onClick={() => assignTechnician(t)}
                  className="w-full text-left p-4 border border-gray-200 rounded-2xl hover:border-green-300 hover:bg-green-50"
                >
                  <h5 className="font-semibold text-gray-800">{t.name}</h5>
                  <p className="text-sm text-gray-600">{t.skill}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mt-16 text-center">
        <p className="text-lg font-semibold">© {new Date().getFullYear()} Colivio | Helping Property Owners Connect with Tenants</p>
      </div>
    </div>
  );
};

const DashboardCard = ({ icon, label, value, color, onClick, clickable = false }) => (
  <div
    onClick={clickable ? onClick : undefined}
    className={`bg-white/80 rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300 ${clickable ? 'cursor-pointer transform hover:scale-105' : ''}`}
  >
    <div className="flex items-center space-x-4">
      <div className={`w-16 h-16 bg-gradient-to-r ${color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>{icon}</div>
      <div>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
        <p className="text-gray-600 font-medium">{label}</p>
        {clickable && <p className="text-xs text-green-600 font-medium mt-1">Click to view details</p>}
      </div>
    </div>
  </div>
);

export default SellerDashboard;
