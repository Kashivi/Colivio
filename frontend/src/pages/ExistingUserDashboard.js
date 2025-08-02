import React, { useState } from 'react';
import { Heart, MessageSquare, Star, AlertTriangle, Send, User, CheckCircle, Sparkles } from 'lucide-react';

const UserDashboard = () => {
  const [complaint, setComplaint] = useState('');
  const [feedback, setFeedback] = useState({
    cleanliness: '',
    communication: '',
    noise: '',
    cooperation: '',
    comments: ''
  });

  const [survey, setSurvey] = useState({
    experience: '',
    suggestions: '',
    roommateIssues: '',
    improvementExpectations: ''
  });

  const [submitStatus, setSubmitStatus] = useState({
    feedback: false,
    survey: false,
    complaint: false
  });

  const handleFeedbackSubmit = () => {
    console.log('Feedback:', feedback);
    setSubmitStatus({ ...submitStatus, feedback: true });
    setTimeout(() => setSubmitStatus({ ...submitStatus, feedback: false }), 3000);
    // send to backend
  };

  const handleSurveySubmit = () => {
    console.log('Survey:', survey);
    setSubmitStatus({ ...submitStatus, survey: true });
    setTimeout(() => setSubmitStatus({ ...submitStatus, survey: false }), 3000);
    // send to backend
  };

  const handleComplaintSubmit = () => {
    console.log('Complaint:', complaint);
    setSubmitStatus({ ...submitStatus, complaint: true });
    setTimeout(() => setSubmitStatus({ ...submitStatus, complaint: false }), 3000);
    // send to backend
  };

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
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl mb-6 shadow-2xl transform hover:scale-110 transition-transform duration-300">
            <Sparkles className="h-10 w-10 text-white animate-pulse" />
          </div>
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Your Living Experience Dashboard
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Help us improve by sharing your feedback and experience with roommates and our platform
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Roommate Feedback Form */}
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Roommate Feedback</h2>
            </div>
            
            {submitStatus.feedback && (
              <div className="bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded-2xl mb-6 flex items-center">
                <CheckCircle className="h-5 w-5 mr-2" />
                Feedback submitted successfully!
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Cleanliness</label>
                <select
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                  value={feedback.cleanliness}
                  onChange={(e) => setFeedback({ ...feedback, cleanliness: e.target.value })}
                >
                  <option value="">Select Rating</option>
                  <option value="Excellent">⭐⭐⭐⭐⭐ Excellent</option>
                  <option value="Good">⭐⭐⭐⭐ Good</option>
                  <option value="Poor">⭐⭐ Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Communication</label>
                <select
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                  value={feedback.communication}
                  onChange={(e) => setFeedback({ ...feedback, communication: e.target.value })}
                >
                  <option value="">Select Rating</option>
                  <option value="Very Friendly">😊 Very Friendly</option>
                  <option value="Neutral">😐 Neutral</option>
                  <option value="Not Communicative">😔 Not Communicative</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Noise Tolerance</label>
                <select
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                  value={feedback.noise}
                  onChange={(e) => setFeedback({ ...feedback, noise: e.target.value })}
                >
                  <option value="">Select Rating</option>
                  <option value="Very Quiet">🤫 Very Quiet</option>
                  <option value="Sometimes Noisy">🔉 Sometimes Noisy</option>
                  <option value="Always Loud">🔊 Always Loud</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Cooperation Level</label>
                <select
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                  value={feedback.cooperation}
                  onChange={(e) => setFeedback({ ...feedback, cooperation: e.target.value })}
                >
                  <option value="">Select Rating</option>
                  <option value="Very Cooperative">🤝 Very Cooperative</option>
                  <option value="Okay">👍 Okay</option>
                  <option value="Uncooperative">👎 Uncooperative</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Additional Comments</label>
                <textarea
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all duration-300 bg-white/70 backdrop-blur-sm h-32 resize-none"
                  value={feedback.comments}
                  onChange={(e) => setFeedback({ ...feedback, comments: e.target.value })}
                  placeholder="Share any other thoughts about your roommate experience..."
                ></textarea>
              </div>

              <button 
                type="button"
                onClick={handleFeedbackSubmit}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <Send className="h-5 w-5" />
                <span>Submit Feedback</span>
              </button>
            </div>
          </div>

          {/* Anonymous Experience Survey */}
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center">
                <Star className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Experience Survey</h2>
            </div>

            {submitStatus.survey && (
              <div className="bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded-2xl mb-6 flex items-center">
                <CheckCircle className="h-5 w-5 mr-2" />
                Survey submitted successfully!
              </div>
            )}

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-6">
              <p className="text-emerald-700 text-sm font-medium">🔒 This survey is completely anonymous and helps us improve our platform</p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">How has your overall experience been with our roommate matching system?</label>
                <select
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm"
                  value={survey.experience}
                  onChange={(e) => setSurvey({ ...survey, experience: e.target.value })}
                >
                  <option value="">Select your experience</option>
                  <option value="Very Satisfactory">🌟 Very Satisfactory</option>
                  <option value="Satisfactory">✅ Satisfactory</option>
                  <option value="Needs Improvement">⚠️ Needs Improvement</option>
                  <option value="Poor">❌ Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Have you faced any issues with your matched roommate?</label>
                <textarea
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm h-24 resize-none"
                  placeholder="Describe briefly if any issues occurred..."
                  value={survey.roommateIssues}
                  onChange={(e) => setSurvey({ ...survey, roommateIssues: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">What features or improvements would you like us to introduce?</label>
                <textarea
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm h-24 resize-none"
                  placeholder="Your suggestions are valuable to us..."
                  value={survey.suggestions}
                  onChange={(e) => setSurvey({ ...survey, suggestions: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">How can we better match roommates in the future?</label>
                <textarea
                  className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-300 bg-white/70 backdrop-blur-sm h-24 resize-none"
                  placeholder="Share your thoughts on improving our matching algorithm..."
                  value={survey.improvementExpectations}
                  onChange={(e) => setSurvey({ ...survey, improvementExpectations: e.target.value })}
                />
              </div>

              <button 
                type="button"
                onClick={handleSurveySubmit}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <Star className="h-5 w-5" />
                <span>Submit Survey</span>
              </button>
            </div>
          </div>
        </div>

        {/* Complaint Form */}
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300 max-w-3xl mx-auto">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-orange-600 rounded-2xl flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Technical Support</h2>
          </div>

          {submitStatus.complaint && (
            <div className="bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded-2xl mb-6 flex items-center">
              <CheckCircle className="h-5 w-5 mr-2" />
              Complaint submitted successfully! Our team will contact you soon.
            </div>
          )}

          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mb-6">
            <p className="text-orange-700 text-sm font-medium">🔧 Having technical issues? Describe your problem and our support team will help you promptly</p>
          </div>

          <div>
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Describe your technical issue</label>
              <textarea
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-red-100 focus:border-red-500 transition-all duration-300 bg-white/70 backdrop-blur-sm h-32 resize-none"
                placeholder="Please provide details about the technical issue you're experiencing..."
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
              ></textarea>
            </div>
            
            <button 
              type="button"
              onClick={handleComplaintSubmit}
              className="w-full bg-gradient-to-r from-red-500 to-orange-600 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <AlertTriangle className="h-5 w-5" />
              <span>Submit Technical Issue</span>
            </button>
          </div>
        </div>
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