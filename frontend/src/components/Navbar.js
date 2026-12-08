// Navigation for the seller pages.
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { getUser, logout, firstName } from '../auth';

const LINKS = [
  ['/dashboard', 'Dashboard'],
  ['/upload-listing', 'Add Listing'],
  ['/listings', 'My Listings'],
  ['/applications', 'Applications'],
];

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getUser();

  return (
    <nav className="bg-green-600 text-white shadow">
      <div className="max-w-7xl mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xl font-bold">Colivio Seller Panel</div>
        <ul className="flex flex-wrap items-center gap-5">
          {LINKS.map(([path, label]) => (
            <li key={path}>
              <Link
                to={path}
                className={location.pathname === path ? 'font-bold underline' : 'text-green-50 hover:text-white'}
              >
                {label}
              </Link>
            </li>
          ))}
          <li className="text-green-100 text-sm hidden sm:block">Hi, {firstName(user)}</li>
          <li>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="flex items-center gap-1 border border-white/70 rounded-full px-3 py-1 text-sm hover:bg-white hover:text-green-700"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
