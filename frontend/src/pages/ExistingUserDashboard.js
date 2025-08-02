import React, { useState } from 'react';
import { Heart, MessageSquare, Star, AlertTriangle, Send, User, CheckCircle, Sparkles, Home, ArrowLeft } from 'lucide-react';

const UserDashboard = () => {
  const [selectedForm, setSelectedForm] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setSuccessMessage(`${selectedForm} submitted successfully!`);
    setTimeout(() => {
      setSuccessMessage('');
      setSelectedForm('');
    }, 3000);
  };

  const FormCard = ({ title, description, onClick, icon: Icon, gradient }) => (
    <>
      <div
        onClick={onClick}
        className="cursor-pointer bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-2"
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
      </div>
    </>
  );

  const FormWrapper = ({ title, children, icon: Icon, gradient }) => (
    <div className="max-w-2xl mx-auto bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 mt-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 ${gradient} rounded-2xl flex items-center justify-center`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">{title}</h2>
        </div>
        <button
          onClick={() => setSelectedForm('')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back</span>
        </button>
      </div>
      <div className="space-y-6">{children}</div>
    </div>
  );

  const AlertSuccess = ({ message }) => (
    <div className="bg-green-100 border border-green-300 text-green-700 px-6 py-4 rounded-2xl max-w-2xl mx-auto mt-6 flex items-center shadow-lg">
      <CheckCircle className="h-6 w-6 mr-3" />
      <span className="font-semibold">{message}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                colivio
              </h1>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-white" />
              </div>
              <div className="text-gray-700 font-medium">
                Welcome back, Kashivi!
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {!selectedForm && (
          <>
            {/* Welcome Section */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl mb-6 shadow-2xl transform hover:scale-110 transition-transform duration-300">
                <Sparkles className="h-10 w-10 text-white animate-pulse" />
              </div>
              <h2 className="text-4xl font-bold text-gray-800 mb-4">
                Your Living Experience Dashboard
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Choose from the options below to share feedback, complete surveys, or report issues
              </p>
            </div>

            {/* Form Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <FormCard
                title="Monthly Roommate Feedback"
                description="Share your thoughts about your current roommate(s) and help improve the living experience for everyone."
                onClick={() => setSelectedForm('Feedback Form')}
                icon={MessageSquare}
                gradient="bg-gradient-to-r from-blue-500 to-purple-600"
              />
              <FormCard
                title="Anonymous Survey"
                description="Help us improve the AI roommate matching algorithm with your valuable insights and preferences."
                onClick={() => setSelectedForm('Survey Form')}
                icon={Star}
                gradient="bg-gradient-to-r from-emerald-500 to-teal-600"
              />
              <FormCard
                title="Raise a Complaint"
                description="Report any issue or raise a maintenance request. Our support team will assist you promptly."
                onClick={() => setSelectedForm('Complaint Form')}
                icon={AlertTriangle}
                gradient="bg-gradient-to-r from-red-500 to-orange-600"
              />
            </div>
          </>
        )}

        {selectedForm === 'Feedback Form' && (
          <FormWrapper 
            title="Monthly Roommate Feedback" 
            icon={MessageSquare}
            gradient="bg-gradient-to-r from-blue-500 to-purple-600"
          >
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6">
              <p className="text-blue-700 text-sm font-medium">💭 Your feedback helps create better roommate matches and improves the living experience</p>
            </div>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Cleanliness Rating (1-5):</span>
              <input
                type="number"
                name="cleanliness"
                min="1"
                max="5"
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                placeholder="Rate from 1 (Poor) to 5 (Excellent)"
                required
              />
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Communication Level (1-5):</span>
              <input
                type="number"
                name="communication"
                min="1"
                max="5"
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                placeholder="Rate from 1 (Poor) to 5 (Excellent)"
                required
              />
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Noise Tolerance Match (1-5):</span>
              <input
                type="number"
                name="noise"
                min="1"
                max="5"
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                placeholder="Rate from 1 (Poor Match) to 5 (Perfect Match)"
                required
              />
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Cooperation & Helpfulness (1-5):</span>
              <input
                type="number"
                name="cooperation"
                min="1"
                max="5"
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                placeholder="Rate from 1 (Uncooperative) to 5 (Very Helpful)"
                required
              />
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Personal Space Respect:</span>
              <select 
                name="personalSpace" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select rating</option>
                <option value="excellent">✅ Always respects boundaries</option>
                <option value="good">👍 Usually respectful</option>
                <option value="fair">⚠ Sometimes intrusive</option>
                <option value="poor">❌ Often disrespectful</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Shared Responsibility (Chores, Bills, etc.):</span>
              <select 
                name="responsibility" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select rating</option>
                <option value="excellent">🌟 Always does their share</option>
                <option value="good">👌 Usually responsible</option>
                <option value="fair">⚡ Sometimes needs reminding</option>
                <option value="poor">😞 Rarely contributes</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Overall Compatibility:</span>
              <select 
                name="compatibility" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select rating</option>
                <option value="excellent">💯 Perfect match</option>
                <option value="good">😊 Good compatibility</option>
                <option value="fair">😐 Manageable differences</option>
                <option value="poor">😔 Poor compatibility</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Would you recommend this roommate to others?</span>
              <select 
                name="recommend" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select option</option>
                <option value="definitely">✅ Definitely yes</option>
                <option value="probably">👍 Probably yes</option>
                <option value="maybe">🤔 Maybe</option>
                <option value="probably-not">👎 Probably not</option>
                <option value="definitely-not">❌ Definitely not</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Additional Comments:</span>
              <textarea
                name="comments"
                rows="4"
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white/70 backdrop-blur-sm h-32 resize-none"
                placeholder="Share any additional thoughts about your roommate experience..."
              />
            </label>

            <button
              onClick={(e) => {
                e.preventDefault();
                handleFormSubmit(e);
              }}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <Send className="h-5 w-5" />
              <span>Submit Feedback</span>
            </button>
          </FormWrapper>
        )}

        {selectedForm === 'Survey Form' && (
          <FormWrapper 
            title="Anonymous AI Matching Survey" 
            icon={Star}
            gradient="bg-gradient-to-r from-emerald-500 to-teal-600"
          >
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-6">
              <p className="text-emerald-700 text-sm font-medium">🔒 This survey is completely anonymous and helps us improve our AI matching algorithm</p>
            </div>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Preferred Sleep Schedule:</span>
              <select 
                name="sleep" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your preference</option>
                <option value="early-bird">🌅 Early Bird (Sleep before 10 PM)</option>
                <option value="night-owl">🌙 Night Owl (Sleep after 12 AM)</option>
                <option value="flexible">⚡ Flexible (No fixed schedule)</option>
                <option value="moderate">🕘 Moderate (10 PM - 12 AM)</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Do you prefer working from home?</span>
              <select 
                name="wfh" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your preference</option>
                <option value="yes">✅ Yes, always WFH</option>
                <option value="no">❌ No, prefer office</option>
                <option value="sometimes">🔄 Sometimes (Hybrid)</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Social Preference:</span>
              <select 
                name="social" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your preference</option>
                <option value="very-social">🎉 Very social - Love hanging out</option>
                <option value="moderately-social">😊 Moderately social - Occasional chats</option>
                <option value="minimally-social">😌 Minimally social - Polite but private</option>
                <option value="very-private">🤐 Very private - Keep to myself</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Cleanliness Level:</span>
              <select 
                name="cleanliness" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your level</option>
                <option value="very-clean">✨ Very clean - Always tidy</option>
                <option value="moderately-clean">🧹 Moderately clean - Regular cleaning</option>
                <option value="casual-clean">😅 Casual - Clean when needed</option>
                <option value="minimal-clean">🤷 Minimal - Basic cleanliness</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Cooking Habits:</span>
              <select 
                name="cooking" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your habit</option>
                <option value="love-cooking">👨‍🍳 Love cooking - Cook daily</option>
                <option value="occasional-cooking">🍳 Occasional cooking - Few times a week</option>
                <option value="simple-cooking">🥪 Simple meals - Basic cooking</option>
                <option value="order-out">🛵 Mostly order out - Rarely cook</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Guest Policy Preference:</span>
              <select 
                name="guests" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your preference</option>
                <option value="frequent-guests">🎊 Love having guests over</option>
                <option value="occasional-guests">👥 Occasional guests are fine</option>
                <option value="rare-guests">🤔 Prefer minimal guests</option>
                <option value="no-guests">🚫 No guests policy</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Noise Tolerance:</span>
              <select 
                name="noise" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your tolerance</option>
                <option value="high-tolerance">🔊 High tolerance - Music, calls OK</option>
                <option value="moderate-tolerance">🔉 Moderate - Normal sounds OK</option>
                <option value="low-tolerance">🔇 Low tolerance - Prefer quiet</option>
                <option value="very-sensitive">🤫 Very sensitive - Need silence</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Budget Range (Monthly):</span>
              <select 
                name="budget" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your range</option>
                <option value="budget-conscious">💰 Under ₹15,000 - Budget conscious</option>
                <option value="moderate-budget">💳 ₹15,000-25,000 - Moderate budget</option>
                <option value="comfortable-budget">💎 ₹25,000-40,000 - Comfortable budget</option>
                <option value="premium-budget">🏆 Above ₹40,000 - Premium budget</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Exercise/Fitness Routine:</span>
              <select 
                name="fitness" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select your routine</option>
                <option value="daily-fitness">💪 Daily fitness enthusiast</option>
                <option value="regular-exercise">🏃 Regular exercise (3-4 times/week)</option>
                <option value="occasional-exercise">🚶 Occasional exercise</option>
                <option value="no-exercise">📺 No regular exercise</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Lifestyle Description:</span>
              <textarea
                name="lifestyle"
                rows="4"
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm h-32 resize-none"
                placeholder="Describe your lifestyle, hobbies, and what you're looking for in a roommate..."
                required
              />
            </label>

            <button
              onClick={(e) => {
                e.preventDefault();
                handleFormSubmit(e);
              }}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <Star className="h-5 w-5" />
              <span>Submit Survey</span>
            </button>
          </FormWrapper>
        )}

        {selectedForm === 'Complaint Form' && (
          <FormWrapper 
            title="Raise a Complaint or Maintenance Request" 
            icon={AlertTriangle}
            gradient="bg-gradient-to-r from-red-500 to-orange-600"
          >
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mb-6">
              <p className="text-orange-700 text-sm font-medium">🔧 Report any issues and our support team will contact you promptly to resolve them</p>
            </div>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Issue Type:</span>
              <select 
                name="issueType" 
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-red-100 focus:border-red-500 transition-all duration-300 bg-white/70 backdrop-blur-sm" 
                required
              >
                <option value="">Select issue type</option>
                <option value="plumbing">🚿 Plumbing</option>
                <option value="electrical">⚡ Electrical</option>
                <option value="internet">📶 Internet</option>
                <option value="other">🔧 Other</option>
              </select>
            </label>

            <label className="block">
              <span className="text-gray-700 font-semibold mb-2 block">Issue Description:</span>
              <textarea
                name="description"
                rows="4"
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-red-100 focus:border-red-500 transition-all duration-300 bg-white/70 backdrop-blur-sm h-32 resize-none"
                placeholder="Please provide detailed information about the issue you're experiencing..."
                required
              />
            </label>

            <button
              onClick={(e) => {
                e.preventDefault();
                handleFormSubmit(e);
              }}
              className="w-full bg-gradient-to-r from-red-500 to-orange-600 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <AlertTriangle className="h-5 w-5" />
              <span>Submit Request</span>
            </button>
          </FormWrapper>
        )}

        {successMessage && <AlertSuccess message={successMessage} />}
      </div>

      {/* Footer */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-lg font-semibold">
            © 2025 Colivio | Your feedback helps us create better experiences
          </p>
          <p className="text-green-200 mt-2">
            Privacy-First • AI-Powered • Trusted by thousands
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;