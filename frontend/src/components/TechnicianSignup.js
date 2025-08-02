import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const TechnicianSignup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    skill: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false); // Added loading state
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // Set loading to true on form submission
    setMessage('');

    try {
      const response = await axios.post('http://localhost:5000/api/technician/register', formData);
      setMessage(response.data.message || 'Registration successful!');
      setTimeout(() => navigate('/login'), 2000); // Increased timeout for better user experience
    } catch (error) {
      setMessage(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false); // Set loading to false after the request is complete
    }
  };

  return (
    // Outer container for centering and background - using a light gray
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      {/* Signup Form Container (white card) - clean, rounded, with a subtle shadow */}
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm text-center">
        {/* Heading - uses a slightly darker gray for better readability */}
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Technician Signup</h2>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          {/* Input field styling - light gray border with a green focus ring to match the brand color */}
          <input
            type="text"
            name="name"
            placeholder="Name"
            onChange={handleChange}
            required
            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-700 placeholder-gray-400"
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={handleChange}
            required
            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-700 placeholder-gray-400"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={handleChange}
            required
            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-700 placeholder-gray-400"
          />
          <input
            type="text"
            name="skill"
            placeholder="Skill (e.g., electrician)"
            onChange={handleChange}
            required
            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-700 placeholder-gray-400"
          />
          {/* Register button - uses the primary green color from the image's header/footer */}
          <button
            type="submit"
            disabled={loading} // Disable the button while loading
            className="w-full bg-green-600 text-white p-3 rounded-md font-semibold hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        {/* Message display - conditional colors for success and error messages */}
        {message && (
          <p
            className={`mt-4 text-sm ${message.includes('successful') ? 'text-green-600' : 'text-red-500'
              }`}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default TechnicianSignup;

