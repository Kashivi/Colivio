// src/components/Navbar.js
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
//import './Navbar.css'; // optional if you want custom styling

const Navbar = () => {
  const location = useLocation();

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>Colivio Seller Panel</div>
      <ul style={styles.navLinks}>
        <li><Link to="/dashboard" style={getLinkStyle(location, '/dashboard')}>Dashboard</Link></li>
        <li><Link to="/upload-listing" style={getLinkStyle(location, '/upload-listing')}>Upload Listing</Link></li>
        <li><Link to="/listings" style={getLinkStyle(location, '/listings')}>My Listings</Link></li>
        <li><Link to="/applications" style={getLinkStyle(location, '/applications')}>Applications</Link></li>
      </ul>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: '#4CAF50',
    color: '#fff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  brand: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
  },
  navLinks: {
    listStyle: 'none',
    display: 'flex',
    gap: '1.5rem',
    margin: 0,
    padding: 0,
  },
};

const getLinkStyle = (location, path) => ({
  color: location.pathname === path ? '#fff' : '#e0f5e7',
  textDecoration: 'none',
  fontWeight: location.pathname === path ? 'bold' : 'normal',
});

export default Navbar;
