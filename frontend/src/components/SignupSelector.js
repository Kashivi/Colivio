import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

const SignupSelector = () => {
  const navigate = useNavigate();

  const cardClass = "w-full sm:w-1/2 lg:w-1/4 p-4"; // Responsive container for each card

  const cardStyle = "flex flex-col items-center justify-center p-6 bg-white rounded-lg shadow-sm border border-gray-200 cursor-pointer transition-all duration-200 ease-in-out hover:transform hover:-translate-y-1 hover:shadow-md hover:border-green-600";

  const iconClass = "text-5xl mb-3 text-green-600"; // Large green icons

  const headingClass = "text-xl font-semibold mb-1 text-gray-700";

  const paragraphClass = "text-sm text-gray-500";

  return (
    // Outer container for centering and background - very light gray from the image's palette
    <div className="min-h-screen flex flex-col items-center bg-gray-50 p-6">
      {/* Centered card group container */}
      <div className="w-full max-w-4xl text-center">
        <h2 className="text-3xl font-bold text-gray-800 mt-10 mb-2">Create an Account</h2>
        <p className="text-gray-600 mb-8">Select your account type to get started</p>

        {/* Card Group - uses flexbox for responsive layout */}
        <div className="flex flex-col sm:flex-row justify-center items-stretch gap-6 flex-wrap">
          {/* Card for Standard User */}
          <div
            className={cardClass}
            onClick={() => navigate('/register')}
          >
            <div className={cardStyle}>
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
              <h3 className={headingClass}>Standard User</h3>
              <p className={paragraphClass}>For regular users</p>
            </div>
          </div>

          {/* Card for Property Owner */}
          <div
            className={cardClass}
            onClick={() => navigate('/seller/signup')}
          >
            <div className={cardStyle}>
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}><path d="M3 21h18" /><path d="M5 21V7l8-4v18" /><path d="M19 21V11l-6-4" /><path d="M9 9v.01" /><path d="M9 12v.01" /><path d="M9 15v.01" /><path d="M9 18v.01" /></svg>
              <h3 className={headingClass}>Property Owner</h3>
              <p className={paragraphClass}>PG/Hostel owners</p>
            </div>
          </div>

          {/* Card for Technician */}
          <div
            className={cardClass}
            onClick={() => navigate('/technician/signup')}
          >
            <div className={cardStyle}>
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>
              <h3 className={headingClass}>Technician</h3>
              <p className={paragraphClass}>Service professionals</p>
            </div>
          </div>

          {/* Card for Administrator */}
          <div
            className={cardClass}
            onClick={() => navigate('/admin/signup')}
          >
            <div className={cardStyle}>
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
              <h3 className={headingClass}>Administrator</h3>
              <p className={paragraphClass}>System management</p>
            </div>
          </div>
        </div>

        {/* Sign in link */}
        <div className="text-center mt-8">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-green-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupSelector;
