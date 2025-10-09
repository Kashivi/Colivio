import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./components/Login"; // ✅ Only once
import SellerDashboard from "./pages/SellerDashboard";
import UploadListing from "./pages/UploadListing";
import Listings from "./pages/Listings";
import Applications from "./pages/Applications";
import UsersDashboard from "./pages/UsersDashboard";
import UserRegister from "./components/UserRegister";
import SellerSignup from "./components/SellerSignup";
import TechnicianSignup from "./components/TechnicianSignup";

import SignupSelector from "./components/SignupSelector";
import TechnicianDashBoard from "./pages/TechnicianDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import mockProperties from "./pages/mockProperties";
import ExistingUserDashboard from "./pages/ExistingUserDashboard";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignupSelector />} />
        <Route path="/register" element={<UserRegister />} />
        <Route path="/seller/signup" element={<SellerSignup />} />
        <Route path="/technician/signup" element={<TechnicianSignup />} />
        <Route path="/dashboard" element={<SellerDashboard />} />
        <Route path="/upload-listing" element={<UploadListing />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/user-dashboard" element={<UsersDashboard />} />
        <Route path="/technician-dashboard" element={<TechnicianDashBoard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/mock-properties" element={<mockProperties />} />
        <Route path="/existing-dashboard" element={<ExistingUserDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
