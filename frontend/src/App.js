import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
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
import ExistingUserDashboard from "./pages/ExistingUserDashboard";
import { RequireRole } from "./auth";

const guard = (roles, element) => <RequireRole roles={roles}>{element}</RequireRole>;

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

        <Route path="/dashboard" element={guard(["seller", "admin"], <SellerDashboard />)} />
        <Route path="/upload-listing" element={guard(["seller", "admin"], <UploadListing />)} />
        <Route path="/listings" element={guard(["seller", "admin"], <Listings />)} />
        <Route path="/applications" element={guard(["seller", "admin"], <Applications />)} />

        <Route path="/user-dashboard" element={guard(["user"], <UsersDashboard />)} />
        <Route path="/existing-dashboard" element={guard(["user"], <ExistingUserDashboard />)} />
        <Route path="/technician-dashboard" element={guard(["technician"], <TechnicianDashBoard />)} />
        <Route path="/admin-dashboard" element={guard(["admin"], <AdminDashboard />)} />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
