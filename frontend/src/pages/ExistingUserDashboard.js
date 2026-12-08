import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageSquare, Star, AlertTriangle, Send, User, CheckCircle, Sparkles, ArrowLeft, LogOut, Users, FileText, Wrench } from 'lucide-react';
import RoommateSurvey from '../components/RoommateSurvey';
import api from '../api';
import { apiError, firstName, getUser, logout } from '../auth';

const inputClass = 'w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 bg-white/70';

const STATUS_BADGE = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-600',
  Pending: 'bg-yellow-100 text-yellow-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Resolved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

const FormCard = ({ title, description, onClick, icon: Icon, gradient }) => (
  <button
    onClick={onClick}
    className="text-left bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
  >
    <div className={`w-16 h-16 ${gradient} rounded-2xl flex items-center justify-center mb-6 shadow-lg`}>
      <Icon className="h-8 w-8 text-white" />
    </div>
    <h3 className="text-2xl font-bold text-gray-800 mb-3">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
    <div className="mt-6 flex items-center text-emerald-600 font-semibold">
      <span>Get Started</span>
      <Send className="h-4 w-4 ml-2" />
    </div>
  </button>
);

const FormWrapper = ({ title, children, icon: Icon, gradient, onBack }) => (
  <div className="max-w-2xl mx-auto bg-white/80 rounded-3xl p-8 shadow-xl border border-white/50 mt-8">
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center space-x-4">
        <div className={`w-12 h-12 ${gradient} rounded-2xl flex items-center justify-center`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-800">{title}</h2>
      </div>
      <button onClick={onBack} className="flex items-center space-x-2 text-gray-600 hover:text-gray-800">
        <ArrowLeft className="h-5 w-5" />
        <span>Back</span>
      </button>
    </div>
    <div className="space-y-6">{children}</div>
  </div>
);

const UserDashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [selectedForm, setSelectedForm] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');
  const [applications, setApplications] = useState([]);
  const [requests, setRequests] = useState([]);
  const [mutual, setMutual] = useState([]);
  const [saving, setSaving] = useState(false);
  const [rating, setRating] = useState({ feedbackId: '', rating: '', comment: '' });
  const [complaint, setComplaint] = useState({ issue: '', category: 'other', priority: 'medium', listing: '', description: '' });

  const load = useCallback(async () => {
    try {
      const [apps, reqs, mut] = await Promise.all([
        api.get('/api/applications'),
        api.get('/api/maintenance'),
        api.get('/api/matches/mutual'),
      ]);
      setApplications(apps.data);
      setRequests(reqs.data);
      setMutual(mut.data);
    } catch (err) {
      setError(apiError(err, 'Could not load your data.'));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const done = (message) => {
    setSelectedForm('');
    setError('');
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 4000);
    load();
  };

  const approvedPlaces = applications.filter((a) => a.status === 'approved' && a.listing);

  const submitRating = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.patch(`/api/match-feedback/${rating.feedbackId}`, {
        rating: Number(rating.rating),
        comment: rating.comment || undefined,
      });
      setRating({ feedbackId: '', rating: '', comment: '' });
      done('Thanks! Your rating helps the matcher learn what makes a good roommate.');
    } catch (err) {
      setError(apiError(err, 'Could not save your rating.'));
    } finally {
      setSaving(false);
    }
  };

  const submitComplaint = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/api/maintenance', { ...complaint, listing: complaint.listing || undefined });
      setComplaint({ issue: '', category: 'other', priority: 'medium', listing: '', description: '' });
      done('Your request has been raised. A technician will pick it up soon.');
    } catch (err) {
      setError(apiError(err, 'Could not raise the request.'));
    } finally {
      setSaving(false);
    }
  };

  const withdraw = async (app) => {
    if (!window.confirm(`Withdraw your application for ${app.listing?.title}?`)) return;
    try {
      await api.patch(`/api/applications/${app._id}/status`, { status: 'withdrawn' });
      load();
    } catch (err) {
      setError(apiError(err, 'Could not withdraw the application.'));
    }
  };

  const cancelRequest = async (req) => {
    if (!window.confirm(`Cancel the request "${req.issue}"?`)) return;
    try {
      await api.delete(`/api/maintenance/${req._id}`);
      load();
    } catch (err) {
      setError(apiError(err, 'Could not cancel the request.'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">colivio</h1>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full flex items-center justify-center">
              <User className="h-5 w-5 text-white" />
            </div>
            <span className="hidden sm:inline text-gray-700 font-medium">Welcome back, {firstName(user)}!</span>
            <button onClick={() => navigate('/user-dashboard')} className="flex items-center gap-1 border border-green-600 text-green-700 px-3 py-1.5 rounded-xl text-sm font-semibold">
              <Users className="h-4 w-4" /> Find matches
            </button>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-2 rounded-xl text-gray-600 hover:bg-gray-100"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {successMessage && (
          <div className="bg-green-100 border border-green-300 text-green-700 px-6 py-4 rounded-2xl max-w-2xl mx-auto mb-6 flex items-center shadow-lg">
            <CheckCircle className="h-6 w-6 mr-3" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}
        {error && <p className="text-red-600 text-center mb-4">{error}</p>}

        {!selectedForm && (
          <>
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl mb-6 shadow-2xl">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-4xl font-bold text-gray-800 mb-4">Your Living Experience Dashboard</h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">Rate your roommates, keep your preferences up to date, or report an issue</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <FormCard
                title="Rate a Roommate"
                description="Rate someone you matched with. Ratings are the strongest signal the matching model learns from."
                onClick={() => setSelectedForm('rating')}
                icon={MessageSquare}
                gradient="bg-gradient-to-r from-blue-500 to-purple-600"
              />
              <FormCard
                title="Update My Preferences"
                description="Change your budget, area or lifestyle answers. Your matches update straight away."
                onClick={() => setSelectedForm('survey')}
                icon={Star}
                gradient="bg-gradient-to-r from-emerald-500 to-teal-600"
              />
              <FormCard
                title="Raise a Complaint"
                description="Report a maintenance issue at your place. Your landlord and technicians will see it."
                onClick={() => setSelectedForm('complaint')}
                icon={AlertTriangle}
                gradient="bg-gradient-to-r from-red-500 to-orange-600"
              />
            </div>

            <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto mt-12">
              <div className="bg-white/80 rounded-3xl p-6 shadow-xl border border-white/50">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><FileText className="h-5 w-5 text-green-600" /> My Applications</h3>
                {applications.length === 0 && <p className="text-gray-500">You haven't applied to any place yet.</p>}
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div key={app._id} className="flex items-center justify-between p-3 bg-white rounded-xl border">
                      <div>
                        <p className="font-semibold">{app.listing?.title || 'Deleted listing'}</p>
                        <p className="text-sm text-gray-500">
                          {app.listing ? `${[app.listing.area, app.listing.city].filter(Boolean).join(', ')} · ₹${app.listing.rent?.toLocaleString('en-IN')}/month` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium capitalize ${STATUS_BADGE[app.status]}`}>{app.status}</span>
                        {app.status === 'pending' && (
                          <button onClick={() => withdraw(app)} className="text-xs text-red-600 underline">Withdraw</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/80 rounded-3xl p-6 shadow-xl border border-white/50">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><Wrench className="h-5 w-5 text-orange-600" /> My Requests</h3>
                {requests.length === 0 && <p className="text-gray-500">No maintenance requests.</p>}
                <div className="space-y-3">
                  {requests.map((req) => (
                    <div key={req._id} className="p-3 bg-white rounded-xl border">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">{req.issue}</p>
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${STATUS_BADGE[req.status]}`}>{req.status}</span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {req.listing?.title ? `${req.listing.title} · ` : ''}
                        {req.category} · {new Date(req.createdAt).toLocaleDateString()}
                        {req.assignedTo ? ` · Technician: ${req.assignedTo.name}` : ''}
                      </p>
                      {req.status === 'Pending' && (
                        <button onClick={() => cancelRequest(req)} className="text-xs text-red-600 underline mt-1">Cancel</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {selectedForm === 'rating' && (
          <FormWrapper title="Rate a Roommate" icon={MessageSquare} gradient="bg-gradient-to-r from-blue-500 to-purple-600" onBack={() => setSelectedForm('')}>
            {mutual.length === 0 ? (
              <p className="text-gray-600">
                You can rate people once you've matched with them (you both pressed Like).{' '}
                <button onClick={() => navigate('/user-dashboard')} className="text-green-700 underline">Find matches</button>
              </p>
            ) : (
              <form onSubmit={submitRating} className="space-y-6">
                <label className="block">
                  <span className="text-gray-700 font-semibold mb-2 block">Roommate</span>
                  <select
                    required
                    value={rating.feedbackId}
                    onChange={(e) => {
                      const m = mutual.find((x) => x.feedbackId === e.target.value);
                      setRating({ feedbackId: e.target.value, rating: m?.rating ? String(m.rating) : '', comment: m?.comment || '' });
                    }}
                    className={inputClass}
                  >
                    <option value="">Select a roommate</option>
                    {mutual.map((m) => (
                      <option key={m.feedbackId} value={m.feedbackId}>
                        {m.name}{m.rating ? ` (rated ${m.rating}/5)` : ''}
                      </option>
                    ))}
                  </select>
                </label>
                <fieldset>
                  <legend className="text-gray-700 font-semibold mb-2">Overall, how good a roommate match are they?</legend>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <label key={n} className={`flex-1 text-center cursor-pointer py-3 rounded-xl border-2 ${rating.rating === String(n) ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                        <input type="radio" name="rating" value={n} required className="sr-only" checked={rating.rating === String(n)} onChange={(e) => setRating({ ...rating, rating: e.target.value })} />
                        {'★'.repeat(n)}
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">1 = poor match · 5 = perfect match</p>
                </fieldset>
                <label className="block">
                  <span className="text-gray-700 font-semibold mb-2 block">Comments (optional)</span>
                  <textarea maxLength={500} value={rating.comment} onChange={(e) => setRating({ ...rating, comment: e.target.value })} className={`${inputClass} h-32 resize-none`} placeholder="What worked well, and what didn't?" />
                </label>
                <button type="submit" disabled={saving} className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-50 flex items-center justify-center gap-2">
                  <Send className="h-5 w-5" /> {saving ? 'Saving…' : 'Submit Rating'}
                </button>
              </form>
            )}
          </FormWrapper>
        )}

        {selectedForm === 'survey' && (
          <div className="max-w-3xl mx-auto bg-white rounded-3xl p-8 shadow-xl mt-8">
            <RoommateSurvey onSaved={() => done('Your preferences have been saved.')} onCancel={() => setSelectedForm('')} />
          </div>
        )}

        {selectedForm === 'complaint' && (
          <FormWrapper title="Raise a Maintenance Request" icon={AlertTriangle} gradient="bg-gradient-to-r from-red-500 to-orange-600" onBack={() => setSelectedForm('')}>
            <form onSubmit={submitComplaint} className="space-y-6">
              <label className="block">
                <span className="text-gray-700 font-semibold mb-2 block">Place</span>
                <select value={complaint.listing} onChange={(e) => setComplaint({ ...complaint, listing: e.target.value })} className={inputClass}>
                  <option value="">{approvedPlaces.length ? 'Select your place' : 'No approved place yet (request goes to Colivio support)'}</option>
                  {approvedPlaces.map((a) => (
                    <option key={a.listing._id} value={a.listing._id}>{a.listing.title}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-gray-700 font-semibold mb-2 block">Issue *</span>
                <input required maxLength={200} value={complaint.issue} onChange={(e) => setComplaint({ ...complaint, issue: e.target.value })} className={inputClass} placeholder="e.g. Bathroom tap leaking" />
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-gray-700 font-semibold mb-2 block">Type</span>
                  <select value={complaint.category} onChange={(e) => setComplaint({ ...complaint, category: e.target.value })} className={inputClass}>
                    <option value="plumbing">🚿 Plumbing</option>
                    <option value="electrical">⚡ Electrical</option>
                    <option value="appliance">🔌 Appliance</option>
                    <option value="internet">📶 Internet</option>
                    <option value="cleaning">🧹 Cleaning</option>
                    <option value="other">🔧 Other</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-gray-700 font-semibold mb-2 block">Priority</span>
                  <select value={complaint.priority} onChange={(e) => setComplaint({ ...complaint, priority: e.target.value })} className={inputClass}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="text-gray-700 font-semibold mb-2 block">Details</span>
                <textarea maxLength={2000} value={complaint.description} onChange={(e) => setComplaint({ ...complaint, description: e.target.value })} className={`${inputClass} h-32 resize-none`} placeholder="Please describe the issue..." />
              </label>
              <button type="submit" disabled={saving} className="w-full bg-gradient-to-r from-red-500 to-orange-600 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-50 flex items-center justify-center gap-2">
                <AlertTriangle className="h-5 w-5" /> {saving ? 'Submitting…' : 'Submit Request'}
              </button>
            </form>
          </FormWrapper>
        )}
      </div>

      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mt-16 text-center">
        <p className="text-lg font-semibold">© {new Date().getFullYear()} Colivio | Your feedback helps us create better experiences</p>
      </div>
    </div>
  );
};

export default UserDashboard;
