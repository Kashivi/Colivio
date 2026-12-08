import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Building, Wrench, Shield, Heart, Sparkles, TrendingUp, Activity, Ban, CheckCircle, Brain, RefreshCw, LogOut, Search } from 'lucide-react';
import api from '../api';
import { apiError, firstName, getUser, logout } from '../auth';

const FEATURE_LABELS = {
  sleepSchedule: 'Sleep schedule',
  cleanliness: 'Cleanliness',
  noiseTolerance: 'Noise tolerance',
  guestsFrequency: 'Guests',
  diet: 'Diet',
  workMode: 'Work mode',
  interests: 'Shared interests',
  bio: 'Bio similarity',
  budgetOverlap: 'Budget overlap',
  sameArea: 'Same area',
};

const pct = (x) => (x === null || x === undefined ? '—' : `${Math.round(x * 100)}%`);
const fixed = (x, d = 3) => (typeof x === 'number' ? x.toFixed(d) : '—');
const sum = (obj = {}) => Object.values(obj).reduce((a, b) => a + b, 0);

const formatUptime = (s) => {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [d && `${d}d`, (d || h) && `${h}h`, `${m}m`].filter(Boolean).join(' ');
};

const growthText = ({ newLast30Days: now, newPrevious30Days: before }) => {
  if (!before) return now ? `+${now} new` : '0';
  const g = ((now - before) / before) * 100;
  return `${g >= 0 ? '+' : ''}${g.toFixed(1)}%`;
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const admin = getUser();
  const [stats, setStats] = useState(null);
  const [model, setModel] = useState(null);
  const [users, setUsers] = useState([]);
  const [userQuery, setUserQuery] = useState({ q: '', role: '' });
  const [selectedTab, setSelectedTab] = useState('overview');
  const [error, setError] = useState('');
  const [retraining, setRetraining] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const [s, m] = await Promise.all([api.get('/api/admin/stats'), api.get('/api/admin/model')]);
      setStats(s.data);
      setModel(m.data);
    } catch (err) {
      setError(apiError(err, 'Could not load admin data.'));
    }
  }, []);

  const loadUsers = useCallback(async (query) => {
    try {
      const { data } = await api.get('/api/admin/users', { params: { q: query.q || undefined, role: query.role || undefined } });
      setUsers(data);
    } catch (err) {
      setError(apiError(err, 'Could not load users.'));
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (selectedTab === 'users') loadUsers(userQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTab, loadUsers]);

  const toggleSuspend = async (u) => {
    if (!window.confirm(`${u.suspended ? 'Reactivate' : 'Suspend'} ${u.name}?`)) return;
    try {
      const { data } = await api.patch(`/api/admin/users/${u._id}`, { suspended: !u.suspended });
      setUsers((us) => us.map((x) => (x._id === u._id ? { ...x, suspended: data.suspended } : x)));
    } catch (err) {
      alert(apiError(err, 'Could not update the user.'));
    }
  };

  const retrain = async () => {
    setRetraining(true);
    try {
      await api.post('/api/admin/model/retrain');
      await loadStats();
    } catch (err) {
      alert(apiError(err, 'Retraining failed.'));
    } finally {
      setRetraining(false);
    }
  };

  if (!stats || !model) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          {error ? (
            <>
              <p className="text-red-600 mb-4">{error}</p>
              <button onClick={loadStats} className="bg-green-600 text-white px-4 py-2 rounded-xl">Retry</button>
            </>
          ) : (
            <>
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-4 animate-spin">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <p className="text-gray-600 text-lg">Loading admin dashboard...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  const latest = model.history[0];
  const maxWeight = Math.max(...model.active.weights.flatMap((w) => [Math.abs(w.weight), Math.abs(w.prior)]), 0.01);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">colivio</h1>
              <p className="text-sm text-gray-500">Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="hidden sm:inline text-gray-700 font-medium">Welcome, {firstName(admin)}!</span>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold px-4 py-2 rounded-2xl flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-wrap justify-center mb-8 bg-white/80 rounded-2xl p-2 shadow-xl border border-white/50">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'users', label: 'User Management', icon: Users },
            { id: 'matching', label: 'Matching AI', icon: Brain },
            { id: 'system', label: 'System Health', icon: Shield },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                selectedTab === tab.id ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg' : 'text-gray-600 hover:bg-green-50 hover:text-green-600'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {error && <p className="text-red-600 text-center mb-4">{error}</p>}

        {selectedTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <DashboardCard icon={<Users className="h-8 w-8" />} label="Roommate Seekers" value={stats.users.byRole.user || 0} color="from-blue-500 to-purple-600" />
              <DashboardCard icon={<Building className="h-8 w-8" />} label="Active Listings" value={stats.listings.byStatus.active || 0} color="from-emerald-500 to-teal-600" />
              <DashboardCard icon={<Wrench className="h-8 w-8" />} label="Technicians" value={stats.users.byRole.technician || 0} color="from-orange-500 to-red-600" />
              <DashboardCard icon={<TrendingUp className="h-8 w-8" />} label="Signups (30d vs prior 30d)" value={growthText(stats.users)} color="from-green-500 to-emerald-600" />
            </div>

            <div className="bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
                <Activity className="h-6 w-6 text-green-600" />
                <span>Platform Analytics</span>
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <Stat label="Total accounts" value={stats.users.total} />
                <Stat label="Sellers" value={stats.users.byRole.seller || 0} />
                <Stat label="Completed surveys" value={stats.users.withSurvey} />
                <Stat label="Beds available" value={`${stats.listings.availableBeds}/${stats.listings.totalBeds}`} />
                <Stat label="Pending applications" value={stats.applications.pending || 0} />
                <Stat label="Approved tenants" value={stats.applications.approved || 0} />
                <Stat label="Open maintenance" value={(stats.maintenance.Pending || 0) + (stats.maintenance['In Progress'] || 0)} />
                <Stat label="Resolved maintenance" value={stats.maintenance.Resolved || 0} />
                <Stat label="Mutual roommate matches" value={stats.matching.mutualMatches} />
                <Stat label="Like rate on suggestions" value={pct(stats.matching.likeRate)} />
                <Stat label="Roommate ratings" value={stats.matching.roommateRatings} />
                <Stat label="Avg roommate rating" value={stats.matching.averageRating ? `${stats.matching.averageRating.toFixed(1)} / 5` : '—'} />
              </div>
            </div>

            <div className="bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Newest accounts</h3>
              <div className="space-y-3">
                {stats.users.recent.map((u) => (
                  <div key={u._id} className="flex justify-between items-center p-3 bg-white/70 rounded-xl">
                    <div>
                      <span className="font-semibold">{u.name}</span> <span className="text-gray-500 text-sm">{u.email}</span>
                    </div>
                    <span className="text-sm text-gray-500 capitalize">{u.role} · {new Date(u.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'users' && (
          <div className="bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50">
            <form
              className="flex flex-wrap gap-3 mb-6"
              onSubmit={(e) => {
                e.preventDefault();
                loadUsers(userQuery);
              }}
            >
              <div className="flex items-center border rounded-xl px-3 bg-white flex-1 min-w-[200px]">
                <Search className="h-4 w-4 text-gray-400" />
                <input
                  value={userQuery.q}
                  onChange={(e) => setUserQuery({ ...userQuery, q: e.target.value })}
                  placeholder="Search name or email"
                  className="p-2 outline-none flex-1"
                />
              </div>
              <select value={userQuery.role} onChange={(e) => setUserQuery({ ...userQuery, role: e.target.value })} className="border rounded-xl p-2">
                <option value="">All roles</option>
                <option value="user">Users</option>
                <option value="seller">Sellers</option>
                <option value="technician">Technicians</option>
                <option value="admin">Admins</option>
              </select>
              <button className="bg-green-600 text-white px-4 rounded-xl">Search</button>
            </form>
            <div className="space-y-3">
              {users.length === 0 && <p className="text-gray-500">No accounts found.</p>}
              {users.map((u) => (
                <div key={u._id} className="flex items-center justify-between p-4 bg-white/70 rounded-2xl border border-white/30">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">{u.name}</h4>
                      <p className="text-sm text-gray-600">{u.email}{u.skill ? ` · ${u.skill}` : ''}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="px-2 py-1 rounded-lg text-xs font-medium bg-blue-100 text-blue-700 capitalize">{u.role}</span>
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${u.suspended ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {u.suspended ? 'Suspended' : 'Active'}
                        </span>
                        <span className="text-xs text-gray-500">Joined {new Date(u.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  {u.role !== 'admin' && (
                    <button
                      onClick={() => toggleSuspend(u)}
                      className={`p-2 rounded-lg flex items-center gap-1 text-sm ${u.suspended ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}
                    >
                      {u.suspended ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                      {u.suspended ? 'Reactivate' : 'Suspend'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'matching' && (
          <div className="space-y-8">
            <div className="bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 flex items-center space-x-3">
                    <Brain className="h-6 w-6 text-green-600" />
                    <span>Roommate matching model</span>
                  </h3>
                  <p className="text-gray-600 mt-1">
                    Logistic regression trained on Like/Pass feedback and roommate ratings. Retrains automatically every 10 feedback events.
                  </p>
                </div>
                <button
                  onClick={retrain}
                  disabled={retraining}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${retraining ? 'animate-spin' : ''}`} />
                  {retraining ? 'Training…' : 'Retrain now'}
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                <Stat label="Weights in use" value={model.active.source === 'learned' ? 'Learned' : 'Hand-set prior'} />
                <Stat label="Training samples" value={model.active.nSamples} />
                <Stat label="Holdout AUC (model)" value={fixed(latest?.metrics?.holdoutAuc)} />
                <Stat label="Holdout AUC (prior)" value={fixed(latest?.metrics?.priorHoldoutAuc)} />
              </div>
              {latest?.note && <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3 mb-6">{latest.note}</p>}

              <h4 className="font-semibold text-gray-800 mb-3">Feature weights (learned vs. prior)</h4>
              <div className="space-y-2">
                {model.active.weights.map(({ feature, weight, prior }) => (
                  <div key={feature} className="grid grid-cols-[140px_1fr_60px] items-center gap-3 text-sm">
                    <span className="text-gray-700">{FEATURE_LABELS[feature] || feature}</span>
                    <div className="space-y-1">
                      <div className="h-3 rounded bg-emerald-500" style={{ width: `${(Math.max(weight, 0) / maxWeight) * 100}%` }} title={`Model ${weight.toFixed(2)}`} />
                      <div className="h-1.5 rounded bg-gray-300" style={{ width: `${(Math.max(prior, 0) / maxWeight) * 100}%` }} title={`Prior ${prior.toFixed(2)}`} />
                    </div>
                    <span className={`text-right ${weight < 0 ? 'text-red-600' : 'text-gray-700'}`}>{weight.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">Green: weight in use. Grey: hand-set starting weight. Negative weights (red) push the score down.</p>
            </div>

            <div className="bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50 overflow-x-auto">
              <h4 className="text-xl font-bold text-gray-800 mb-4">Training history</h4>
              <table className="min-w-full text-sm">
                <thead className="text-gray-500 text-left">
                  <tr>
                    <th className="py-2 pr-4">Trained</th>
                    <th className="py-2 pr-4">Result</th>
                    <th className="py-2 pr-4">Samples (positive)</th>
                    <th className="py-2 pr-4">Holdout AUC</th>
                    <th className="py-2 pr-4">Prior AUC</th>
                    <th className="py-2 pr-4">Log-loss</th>
                  </tr>
                </thead>
                <tbody>
                  {model.history.map((h) => (
                    <tr key={h._id} className="border-t">
                      <td className="py-2 pr-4">{new Date(h.createdAt).toLocaleString()}</td>
                      <td className="py-2 pr-4 capitalize">{h.source}</td>
                      <td className="py-2 pr-4">{h.nSamples} ({h.nPositive})</td>
                      <td className="py-2 pr-4">{fixed(h.metrics?.holdoutAuc)}</td>
                      <td className="py-2 pr-4">{fixed(h.metrics?.priorHoldoutAuc)}</td>
                      <td className="py-2 pr-4">{fixed(h.metrics?.holdoutLogLoss)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedTab === 'system' && (
          <div className="bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center space-x-3">
                <Shield className="h-6 w-6 text-green-600" />
                <span>System Health</span>
              </h3>
              <button onClick={loadStats} className="text-sm text-green-700 underline">Refresh</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Health label="Database" ok={stats.system.database === 'connected'} text={stats.system.database} />
              <Health label="API uptime" ok text={formatUptime(stats.system.uptimeSeconds)} />
              <Health label="Server memory (RSS)" ok={stats.system.memoryMb < 1024} text={`${stats.system.memoryMb} MB`} />
              <Health label="Runtime" ok text={`Node ${stats.system.node}`} />
              <Health label="Suspended accounts" ok={!stats.users.suspended} text={String(stats.users.suspended)} />
              <Health label="Total feedback events" ok text={String(stats.matching.feedback)} />
            </div>
            <p className="text-xs text-gray-500 mt-4">Totals across all records: {sum(stats.applications)} applications, {sum(stats.maintenance)} maintenance requests.</p>
          </div>
        )}
      </div>

      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mt-16 text-center">
        <p className="text-lg font-semibold">© {new Date().getFullYear()} Colivio | System Administration Panel</p>
      </div>
    </div>
  );
};

const Stat = ({ label, value }) => (
  <div className="text-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl">
    <div className="text-2xl font-bold text-green-700">{value}</div>
    <div className="text-gray-600 text-sm">{label}</div>
  </div>
);

const Health = ({ label, ok, text }) => (
  <div className={`p-6 rounded-2xl ${ok ? 'bg-green-50' : 'bg-yellow-50'}`}>
    <h4 className="font-semibold text-gray-800 mb-2">{label}</h4>
    <div className="flex items-center space-x-2">
      <div className={`w-3 h-3 rounded-full ${ok ? 'bg-green-500' : 'bg-yellow-500'}`} />
      <span className={ok ? 'text-green-700' : 'text-yellow-700'}>{text}</span>
    </div>
  </div>
);

const DashboardCard = ({ icon, label, value, color }) => (
  <div className="bg-white/80 rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
    <div className="flex items-center space-x-4">
      <div className={`w-16 h-16 bg-gradient-to-r ${color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>{icon}</div>
      <div>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
        <p className="text-gray-600 font-medium">{label}</p>
      </div>
    </div>
  </div>
);

export default AdminDashboard;
