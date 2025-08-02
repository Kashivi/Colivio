import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const UserRegister = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await axios.post(
        'http://localhost:5000/api/user/register',
        form,
        { timeout: 5000 }
      );

      setMessage(res.data.message || 'Registration successful!');

      // Auto-redirect to login after successful registration
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Outer container for centering and background - uses a very light gray from the image's palette
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      {/* Registration Form Container (white card) - clean, rounded, with a subtle shadow */}
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm text-center">
        {/* Heading - uses a slightly darker gray for better readability */}
        <h2 className="text-3xl font-bold text-gray-800 mb-6">User Signup</h2>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          {/* Input field styling - light gray border with a green focus ring to match the brand color */}
          <input
            name="name"
            placeholder="Full Name"
            onChange={handleChange}
            required
            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-700 placeholder-gray-400"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            onChange={handleChange}
            required
            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-700 placeholder-gray-400"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={handleChange}
            required
            minLength="6"
            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-gray-700 placeholder-gray-400"
          />
          {/* Register button - uses the primary green color from the image's header/footer */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white p-3 rounded-md font-semibold hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        {/* Message display - conditional colors for success and error messages */}
        {message && (
          <p
            className={`mt-4 text-sm ${message.includes('success') ? 'text-green-600' : 'text-red-500'
              }`}
          >
            {message}
          </p>
        )}

        {/* Links section - text is a muted gray, and links use the primary green color */}
        <div className="mt-6 space-y-2">
          <p className="text-gray-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-green-600 hover:underline">
              Sign in
            </Link>
          </p>
          <p className="text-gray-600 text-sm">
            <Link to="/signup" className="text-green-600 hover:underline">
              &larr; Back to account types
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserRegister;