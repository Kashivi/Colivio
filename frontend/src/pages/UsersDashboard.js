import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RoommateSurvey from '../components/RoommateSurvey';
import api from '../api';
import { apiError, firstName, getUser, logout } from '../auth';
import { Users, MapPin, Wifi, Car, Shield, Heart, Sparkles, CheckCircle, User, Search, ThumbsUp, X, Bed, Home, LogOut, Mail, Brain } from 'lucide-react';

// Labels for the 1-5 survey answers and the 0-1 sleep slider.
const LEVELS = ['Very low', 'Low', 'Moderate', 'High', 'Very high'];
const sleepLabel = (s) => (s < 0.35 ? 'Early bird' : s > 0.65 ? 'Night owl' : 'In between');
const WORK_LABELS = { office: 'Office', remote: 'Work from home', hybrid: 'Hybrid', student: 'Student' };
const ROOM_LABELS = { shared: 'Shared room', private: 'Private room', entire: 'Entire flat' };
const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const formatBudget = (min, max) => `${rupees(min)} - ${rupees(max)}`;

export default function UsersDashboard() {
  const navigate = useNavigate();
  const user = getUser();
  const [currentStep, setCurrentStep] = useState('welcome');
  const [loadingLabel, setLoadingLabel] = useState('');
  const [hasProfile, setHasProfile] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [availableProperties, setAvailableProperties] = useState([]);
  const [propertiesError, setPropertiesError] = useState('');
  const [matches, setMatches] = useState([]);
  const [modelInfo, setModelInfo] = useState(null);
  const [matchesError, setMatchesError] = useState('');
  const [mutual, setMutual] = useState([]);
  const [applyState, setApplyState] = useState({}); // listingId -> 'saving' | error message
  // userId -> 'saving' | 'error', while a Like/Pass is in flight or failed
  const [feedbackState, setFeedbackState] = useState({});

  useEffect(() => {
    api
      .get('/api/profiles/me')
      .then(() => setHasProfile(true))
      .catch(() => setHasProfile(false));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const fetchMutual = async () => {
    try {
      const { data } = await api.get('/api/matches/mutual');
      setMutual(data);
    } catch {
      // Mutual matches are a bonus section; leave the last known list on failure.
    }
  };

  const fetchMatches = async (listing = selectedProperty) => {
    setMatchesError('');
    try {
      const { data } = await api.get('/api/matches', { params: { listing: listing?._id } });
      setMatches(data.matches);
      setModelInfo(data.model);
    } catch (err) {
      setMatches([]);
      setMatchesError(
        err.response?.status === 404
          ? 'Complete the roommate survey to see your matches.'
          : apiError(err, 'Could not load your matches. Please try again.')
      );
    }
    fetchMutual();
  };

  const loadProperties = async () => {
    setLoadingLabel('Finding Places for You...');
    setCurrentStep('analyzing');
    setSelectedProperty(null);
    setPropertiesError('');
    try {
      const { data } = await api.get('/api/listings/recommended');
      setAvailableProperties(data);
    } catch (err) {
      setAvailableProperties([]);
      setPropertiesError(apiError(err, 'Could not load places. Please try again.'));
    }
    setCurrentStep('propertySelection');
  };

  const handleSurveySaved = () => {
    setHasProfile(true);
    loadProperties();
  };

  const showRoommates = async (property) => {
    setSelectedProperty(property);
    setLoadingLabel('Finding Compatible Roommates...');
    setCurrentStep('analyzing');
    await fetchMatches(property);
    setCurrentStep('roomRecommendations');
  };

  const handleApply = async (property) => {
    setApplyState((s) => ({ ...s, [property._id]: 'saving' }));
    try {
      await api.post('/api/applications', { listing: property._id });
    } catch (err) {
      if (err.response?.status !== 409) {
        setApplyState((s) => ({ ...s, [property._id]: apiError(err, 'Could not apply.') }));
        return;
      }
    }
    setApplyState(({ [property._id]: _done, ...rest }) => rest);
    setAvailableProperties((ps) => ps.map((p) => (p._id === property._id ? { ...p, myApplicationStatus: 'pending' } : p)));
    showRoommates({ ...property, myApplicationStatus: 'pending' });
  };

  // Like or Pass: record it with the score the user saw, then drop the card.
  const handleFeedback = async (match, liked) => {
    setFeedbackState((s) => ({ ...s, [match.userId]: 'saving' }));
    try {
      await api.post('/api/match-feedback', { matchedUser: match.userId, liked, scoreShown: match.score });
    } catch (err) {
      // 409: already rated this person (e.g. in another tab), so removing the card is still right.
      if (err.response?.status !== 409) {
        setFeedbackState((s) => ({ ...s, [match.userId]: 'error' }));
        return;
      }
    }
    setMatches((ms) => ms.filter((m) => m.userId !== match.userId));
    setFeedbackState(({ [match.userId]: _done, ...rest }) => rest);
    if (liked) fetchMutual();
  };

  const getCompatibilityColor = (score) => (score >= 80 ? 'text-green-500' : score >= 65 ? 'text-blue-500' : 'text-yellow-500');
  const getCompatibilityBg = (score) => (score >= 80 ? 'bg-green-100' : score >= 65 ? 'bg-blue-100' : 'bg-yellow-100');

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">colivio</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-gray-700 font-medium">Welcome, {firstName(user)}</span>
            <button onClick={() => navigate('/existing-dashboard')} className="flex items-center gap-1 border border-green-600 text-green-700 px-3 py-1.5 rounded-xl text-sm font-semibold">
              <Home className="h-4 w-4" /> My Home
            </button>
            <button onClick={handleLogout} className="p-2 rounded-xl text-gray-600 hover:bg-gray-100" aria-label="Log out" title="Log out">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {currentStep === 'welcome' && (
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl mb-6 shadow-2xl">
              <Sparkles className="h-12 w-12 text-white animate-pulse" />
            </div>
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Find Your Perfect Living Space & Compatible Roommates</h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              We rank real listings against your budget and area, then match you with roommates using a model that learns from what people
              actually like — including you.
            </p>

            <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 max-w-md mx-auto">
              <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full mx-auto mb-6">
                <Search className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-semibold mb-4">{hasProfile ? 'Welcome back!' : 'Ready to Start?'}</h3>
              <p className="text-gray-600 mb-6">
                Step 1: Tell us your budget and lifestyle
                <br />
                Step 2: Pick a place and meet compatible roommates
              </p>
              <button
                onClick={() => setCurrentStep('survey')}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300"
              >
                {hasProfile ? 'Update My Preferences' : 'Find My Perfect Place'}
              </button>
              {hasProfile && (
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <button onClick={loadProperties} className="border-2 border-green-500 text-green-700 py-3 rounded-2xl font-semibold">
                    Browse places
                  </button>
                  <button onClick={() => showRoommates(null)} className="border-2 border-green-500 text-green-700 py-3 rounded-2xl font-semibold">
                    See roommates
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {currentStep === 'survey' && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="survey-title" className="bg-white rounded-3xl p-8 shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-auto">
              <RoommateSurvey onSaved={handleSurveySaved} onCancel={() => setCurrentStep('welcome')} />
            </div>
          </div>
        )}

        {currentStep === 'analyzing' && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-8 animate-spin">
              <Sparkles className="h-12 w-12 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">{loadingLabel}</h3>
          </div>
        )}

        {currentStep === 'propertySelection' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Places That Fit You</h2>
              <p className="text-gray-600">Ranked by your budget, preferred area and who you've liked as a roommate</p>
            </div>

            {propertiesError && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-2xl p-6 text-center">
                <p className="mb-4">{propertiesError}</p>
                <button onClick={loadProperties} className="bg-green-600 text-white py-2 px-6 rounded-xl font-semibold">Try again</button>
              </div>
            )}

            {!propertiesError && availableProperties.length === 0 && (
              <div className="bg-white/80 rounded-2xl p-8 text-center text-gray-600 shadow">
                <p className="mb-4">No listings with free beds match your city and budget yet. You can still find roommates and look for a place together.</p>
              </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableProperties.map((property) => {
                const state = applyState[property._id];
                return (
                  <div key={property._id} className="bg-white/80 rounded-2xl overflow-hidden shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300 flex flex-col">
                    <div className="relative">
                      {property.images?.[0] ? (
                        <img src={property.images[0]} alt={property.title} className="w-full h-48 object-cover" />
                      ) : (
                        <div className="w-full h-48 bg-gradient-to-br from-emerald-100 to-teal-200 flex items-center justify-center">
                          <Home className="h-16 w-16 text-emerald-600" />
                        </div>
                      )}
                      <div className="absolute top-4 right-4 bg-white/90 rounded-xl px-3 py-1 text-sm font-semibold text-green-700">{property.fitScore}% fit</div>
                      <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-xl text-sm font-semibold">{ROOM_LABELS[property.roomType] || property.roomType}</div>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{property.title}</h3>
                      <div className="flex items-center text-gray-500 text-sm mb-3">
                        <MapPin className="h-4 w-4 mr-1" />
                        {[property.area, property.city].filter(Boolean).join(', ')}
                      </div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-bold text-green-600">{rupees(property.rent)}/month</span>
                        <span className="text-sm text-gray-600 flex items-center"><Bed className="h-4 w-4 mr-1" />{property.availableBeds} free</span>
                      </div>
                      {property.description && <p className="text-gray-600 text-sm mb-3">{property.description}</p>}
                      <ul className="mb-3 space-y-1">
                        {property.fitReasons.map((r) => (
                          <li key={r} className="text-sm text-gray-600 flex items-start"><Sparkles className="h-4 w-4 mr-2 mt-0.5 text-green-500 flex-shrink-0" />{r}</li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {property.amenities?.map((amenity) => (
                          <span key={amenity} className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg text-xs flex items-center">
                            {amenity === 'Wi-Fi' && <Wifi className="h-3 w-3 mr-1" />}
                            {amenity === 'Parking' && <Car className="h-3 w-3 mr-1" />}
                            {amenity === 'Security' && <Shield className="h-3 w-3 mr-1" />}
                            {amenity}
                          </span>
                        ))}
                      </div>
                      {property.seller?.name && <p className="text-xs text-gray-500 mb-3">Listed by {property.seller.name}</p>}
                      {state && state !== 'saving' && <p className="text-sm text-red-600 mb-2">{state}</p>}

                      <div className="mt-auto space-y-2">
                        {property.myApplicationStatus && property.myApplicationStatus !== 'withdrawn' ? (
                          <div className="text-center text-sm font-semibold text-green-700 bg-green-50 rounded-xl py-2 capitalize">
                            Application {property.myApplicationStatus}
                          </div>
                        ) : (
                          <button
                            onClick={() => handleApply(property)}
                            disabled={state === 'saving'}
                            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50"
                          >
                            {state === 'saving' ? 'Applying…' : 'Apply & Find Roommates'}
                          </button>
                        )}
                        <button onClick={() => showRoommates(property)} className="w-full border-2 border-green-500 text-green-700 py-2 rounded-xl font-semibold">
                          Find roommates for this place
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="text-center">
              <button onClick={() => showRoommates(null)} className="text-green-700 underline font-semibold">
                Skip — just show me compatible roommates
              </button>
            </div>
          </div>
        )}

        {currentStep === 'roomRecommendations' && (
          <div className="space-y-12">
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-3xl p-8 text-center shadow-2xl">
              <CheckCircle className="h-16 w-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">{matches.length ? 'Compatible Roommates Found!' : 'Your Roommate Matches'}</h2>
              <p className="text-xl opacity-90">
                People looking in your city and budget{selectedProperty ? ` — those also interested in ${selectedProperty.title} are shown first` : ''}
              </p>
              {modelInfo && (
                <p className="mt-3 inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1 text-sm">
                  <Brain className="h-4 w-4" />
                  {modelInfo.personalized
                    ? 'Personalised to your Likes and Passes'
                    : modelInfo.source === 'learned'
                    ? `Ranked by a model trained on ${modelInfo.trainingSamples} real roommate decisions`
                    : 'Like or Pass to teach the matcher what you want'}
                </p>
              )}
              <div className="mt-4">
                <button onClick={loadProperties} className="bg-white/20 hover:bg-white/30 rounded-xl px-4 py-2 text-sm font-semibold">
                  ← Back to places
                </button>
              </div>
            </div>

            {mutual.length > 0 && (
              <div>
                <div className="flex items-center space-x-3 mb-4">
                  <Heart className="h-8 w-8 text-pink-500" />
                  <h2 className="text-3xl font-bold text-gray-800">Mutual Matches</h2>
                </div>
                <p className="text-gray-600 mb-4">You both liked each other, so you can now see each other's contact details.</p>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mutual.map((m) => (
                    <div key={m.userId} className="bg-white/90 rounded-2xl p-5 shadow border border-pink-100">
                      <h3 className="text-lg font-bold text-gray-800">{m.name}</h3>
                      <p className="text-sm text-gray-500 mb-2">{[m.area, m.city].filter(Boolean).join(', ')}</p>
                      <a href={`mailto:${m.email}`} className="inline-flex items-center gap-2 text-green-700 font-semibold">
                        <Mail className="h-4 w-4" /> {m.email}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center space-x-3 mb-8">
                <Users className="h-8 w-8 text-green-600" />
                <h2 className="text-3xl font-bold text-gray-800">Your Best Matches</h2>
              </div>

              {matchesError && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-2xl p-6 text-center">
                  <p className="mb-4">{matchesError}</p>
                  <button onClick={() => fetchMatches()} className="bg-gradient-to-r from-green-500 to-emerald-500 text-white py-2 px-6 rounded-xl font-semibold">
                    Try again
                  </button>
                </div>
              )}

              {!matchesError && matches.length === 0 && (
                <div className="bg-white/80 rounded-2xl p-8 text-center text-gray-600 shadow">
                  No more matches right now. Check back as more people join in your city, or widen your budget in the survey.
                </div>
              )}

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matches.map((match) => {
                  const state = feedbackState[match.userId];
                  return (
                    <div key={match.userId} className="bg-white/80 rounded-2xl overflow-hidden shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
                      <div className="p-6">
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                            <User className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">{match.name.split(' ')[0]}</h3>
                            <div className="flex items-center text-gray-500 text-sm">
                              <MapPin className="h-4 w-4 mr-1" />
                              {[match.area, match.city].filter(Boolean).join(', ')}
                            </div>
                          </div>
                          {match.sameListing && (
                            <span className="ml-auto bg-purple-100 text-purple-700 text-xs font-semibold px-2 py-1 rounded-lg">Same place</span>
                          )}
                        </div>

                        <div className={`${getCompatibilityBg(match.score)} rounded-xl p-3 mb-4 text-center`}>
                          <div className={`text-2xl font-bold ${getCompatibilityColor(match.score)}`}>{match.score}%</div>
                          <div className="text-sm text-gray-600">Predicted compatibility</div>
                        </div>

                        <div className="mb-4">
                          <span className="font-semibold text-gray-700">Why you match:</span>
                          <ul className="mt-1 space-y-1">
                            {match.reasons.map((reason) => (
                              <li key={reason} className="flex items-start text-sm text-gray-600">
                                <Sparkles className="h-4 w-4 mr-2 mt-0.5 text-green-500 flex-shrink-0" />
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {match.commonInterests.length > 0 && (
                          <div className="mb-4">
                            <span className="font-semibold text-gray-700">Common Interests:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {match.commonInterests.map((interest) => (
                                <span key={interest} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg text-xs capitalize">{interest}</span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                          <div><span className="font-semibold">Budget:</span> {formatBudget(match.budgetMin, match.budgetMax)}</div>
                          <div><span className="font-semibold">Sleep:</span> {sleepLabel(match.sleepSchedule)}</div>
                          <div><span className="font-semibold">Cleanliness:</span> {LEVELS[match.cleanliness - 1]}</div>
                          <div><span className="font-semibold">Guests:</span> {LEVELS[match.guestsFrequency - 1]}</div>
                          {match.workMode && (
                            <div className="col-span-2"><span className="font-semibold">Work:</span> {WORK_LABELS[match.workMode]}</div>
                          )}
                        </div>

                        {match.bio && <p className="text-sm text-gray-600 italic mb-4">“{match.bio}”</p>}

                        <div className="bg-gray-50 p-3 rounded-lg mb-4">
                          <p className="text-xs text-gray-600 text-center">🔒 Contact details are shared only when you both Like each other.</p>
                        </div>

                        {state === 'error' && <p className="text-sm text-red-600 text-center mb-2">Could not save. Please try again.</p>}

                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => handleFeedback(match, false)}
                            disabled={state === 'saving'}
                            className="flex items-center justify-center border-2 border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-100 disabled:opacity-50"
                          >
                            <X className="h-5 w-5 mr-1" /> Pass
                          </button>
                          <button
                            onClick={() => handleFeedback(match, true)}
                            disabled={state === 'saving'}
                            className="flex items-center justify-center bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50"
                          >
                            <ThumbsUp className="h-5 w-5 mr-1" /> Like
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mt-16 text-center">
        <p className="text-lg font-semibold">© {new Date().getFullYear()} Colivio | Helping Women Find Safe & Compatible Living Spaces</p>
      </div>
    </div>
  );
}
