import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Heart, Mail, Lock, Eye, EyeOff, Sparkles, Shield, Users, Home } from 'lucide-react';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Try user login first
      const userRes = await axios.post(
        'http://localhost:5000/api/user/login',
        form
      );
      handleLoginSuccess(userRes, 'user', '/user-dashboard');
    } catch (userError) {
      if (userError.response?.status === 401 || userError.response?.status === 400) {
        try {
          // Try technician login
          const techRes = await axios.post(
            'http://localhost:5000/api/technician/login',
            form
          );
          handleLoginSuccess(techRes, 'technician', '/technician-dashboard');
        } catch (techError) {
          if (techError.response?.status === 401 || techError.response?.status === 400) {
            try {
              // Try seller login
              const sellerRes = await axios.post(
                'http://localhost:5000/api/seller/login',
                form
              );
              handleLoginSuccess(sellerRes, 'seller', '/dashboard');
            } catch (sellerError) {
              handleLoginError(sellerError);
            }
          } else {
            handleLoginError(techError);
          }
        }
      } else {
        handleLoginError(userError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (response, expectedRole, route) => {
    const userData = response.data.user || response.data.technician || response.data.seller || response.data.admin;

    // Handle admin role specially
    if (response.data.role === 'admin') {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(userData));
      navigate('/admin-dashboard');
      return;
    }

    if (response.data.role === expectedRole) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(userData));

      // ✅ Redirect based on email and role
      if (expectedRole === 'user') {
        if (userData.email === 'admin@colivio.com' || userData.email === 'adminuser@gmail.com') {
          navigate('/admin-dashboard'); // Admin users
        } else if (userData.email === 'adminuser@gmail.com') {
          navigate('/existing-dashboard'); // Legacy admin user
        } else {
          navigate('/user-dashboard'); // Regular users
        }
      } else {
        // ✅ For other roles, use their default routes
        navigate(route);
      }
    } else {
      setMessage('Role mismatch - contact support');
      console.log("Expected Role:", expectedRole);
      console.log("API Response Data:", JSON.stringify(response.data, null, 2));
    }
  };

  const handleLoginError = (error) => {
    if (error.response) {
      // Server responded with error status
      if (error.response.status >= 500) {
        setMessage('Server error - try again later');
      } else {
        setMessage('Invalid email or password');
      }
    } else if (error.request) {
      // No response received
      setMessage('Network error - check connection');
    } else {
      // Other errors
      setMessage('Login failed - try again');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-green-200 to-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-70"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-emerald-200 to-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-70"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-gradient-to-r from-teal-200 to-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-70"></div>
      </div>

      {/* Main Content */}
      <div className="relative w-full max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side - Branding */}
          <div className="text-center lg:text-left space-y-8">
            <div className="flex items-center justify-center lg:justify-start space-x-3 mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-2xl">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                colivio
              </h1>
            </div>

            <div className="space-y-6">
              <h2 className="text-5xl font-bold text-gray-800 leading-tight">
                Welcome Back to Your
                <span className="block bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  Perfect Living Space
                </span>
              </h2>
              
              <p className="text-xl text-gray-600 max-w-lg">
                Continue your journey to find compatible roommates and safe, comfortable living spaces designed for modern lifestyles.
              </p>

              {/* Feature highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                <div className="bg-white/60 backdrop-blur-lg rounded-2xl p-4 text-center border border-white/50">
                  <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-gray-700">Privacy Protected</p>
                </div>
                <div className="bg-white/60 backdrop-blur-lg rounded-2xl p-4 text-center border border-white/50">
                  <Users className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-gray-700">Smart Matching</p>
                </div>
                <div className="bg-white/60 backdrop-blur-lg rounded-2xl p-4 text-center border border-white/50">
                  <Home className="h-8 w-8 text-teal-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-gray-700">Verified Properties</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="w-full max-w-md mx-auto">
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/50">
              
              {/* Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl mb-4 shadow-xl">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Welcome Back</h3>
                <p className="text-gray-600">Sign in to continue your journey</p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Email Field */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white/70 backdrop-blur-sm text-gray-700 placeholder-gray-400 transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white/70 backdrop-blur-sm text-gray-700 placeholder-gray-400 transition-all duration-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Signing In...</span>
                    </div>
                  ) : (
                    'Sign In'
                  )}
                </button>

                {/* Message Display */}
                {message && (
                  <div className={`p-4 rounded-xl text-center text-sm font-medium ${
                    message.includes('Invalid') || message.includes('failed')
                      ? 'bg-red-100 text-red-700 border border-red-200'
                      : 'bg-orange-100 text-orange-700 border border-orange-200'
                  }`}>
                    {message}
                  </div>
                )}

                {/* Divider */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">New to Colivio?</span>
                  </div>
                </div>

                {/* Signup Button */}
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="w-full bg-white border-2 border-green-500 text-green-600 py-4 rounded-2xl font-bold text-lg hover:bg-green-50 hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                >
                  Create New Account
                </button>

              </form>

              {/* Footer */}
              <div className="mt-6 text-center">
                <p className="text-xs text-gray-500">
                  By signing in, you agree to our Terms of Service and Privacy Policy
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 z-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm font-medium">
            © 2025 Colivio | Helping Women Find Safe & Compatible Living Spaces
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;