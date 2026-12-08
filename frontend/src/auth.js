// Login state saved by components/Login.js.
import React from 'react';
import { Navigate } from 'react-router-dom';

export const ROLE_HOME = {
  admin: '/admin-dashboard',
  user: '/user-dashboard',
  technician: '/technician-dashboard',
  seller: '/dashboard',
};

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || null;
  } catch {
    return null;
  }
};

export const isLoggedIn = () => Boolean(localStorage.getItem('token') && getUser());

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const firstName = (user) => (user?.name || '').trim().split(/\s+/)[0] || 'there';

// Message for a failed API call.
export const apiError = (err, fallback = 'Something went wrong. Please try again.') =>
  err?.response?.data?.message || (err?.request && !err?.response ? 'Network error - check your connection' : fallback);

// Route guard: sends logged-out visitors to /login and other roles to their own dashboard.
export function RequireRole({ roles, children }) {
  const user = getUser();
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
  return children;
}
