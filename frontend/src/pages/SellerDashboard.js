import React, { useEffect, useState } from 'react';
import { Users, Home, Bed, Plus, Bell, Settings, User, Heart, Sparkles, CheckCircle, Clock, AlertTriangle, Wrench } from 'lucide-react';

const SellerDashboard = () => {
  const [sellerData, setSellerData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const mockData = {
        sellerName: 'Neha',
        hostelName: 'Neha PG',
        totalListings: 1,
        totalBeds: 10,
        bedsAvailable: 3,
        usersInterested: 5,
        recentApplications: [
          { id: 'APP101', status: 'Pending', user: 'Anjali Sharma', date: '2 hours ago', avatar: 'AS' },
          { id: 'APP102', status: 'Approved', user: 'Sneha Patel', date: '1 day ago', avatar: 'SP' },
          { id: 'APP103', status: 'Rejected', user: 'Priya Singh', date: '2 days ago', avatar: 'PS' },
          { id: 'APP104', status: 'Pending', user: 'Kavya Reddy', date: '3 days ago', avatar: 'KR' },
        ],
        serviceRequests: [
          { 
            id: 'SR001', 
            name: 'Plumbing Issue in Room 203', 
            message: 'Water leakage reported by tenant. Needs immediate attention.',
            priority: 'High',
            date: '1 hour ago'
          },
          { 
            id: 'SR002', 
            name: 'AC not working in Room 105', 
            message: 'Air conditioning unit stopped working. Technician required urgently.',
            priority: 'Medium',
            date: '3 hours ago'
          },
          { 
            id: 'SR003', 
            name: 'Wi-Fi connectivity issues', 
            message: 'Multiple tenants reporting slow internet speeds in common areas.',
            priority: 'Low',
            date: '1 day ago'
          },
        ],
      };
      setSellerData(mockData);
    };

    fetchData();
  }, []);

  const handleAddListing = () => {
    alert('Redirecting to Add Listing page...');
  };

  const handleViewTechnicians = (requestId) => {
    alert(`Viewing available technicians for request: ${requestId}`);
  };

  const handleViewInterestedUsers = () => {
    alert('Viewing interested users...');
  };

  const handleApplicationAction = (appId, action) => {
    alert(`${action} application ${appId}`);
  };

  if (!sellerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-4 animate-spin">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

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
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  colivio
                </h1>
                <p className="text-sm text-gray-500">Seller Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <span className="text-gray-700 font-medium">Welcome, {sellerData.sellerName}!</span>
              </div>
              <button
                onClick={handleAddListing}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold px-6 py-2 rounded-2xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Listing</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl mb-6 shadow-2xl transform hover:scale-110 transition-transform duration-300">
            <Home className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-4xl font-bold text-gray-800 mb-2">
            {sellerData.hostelName}
          </h2>
          <p className="text-xl text-gray-600">
            Manage your property and tenant applications
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <DashboardCard 
            icon={<Home className="h-8 w-8" />} 
            label="Active Listings" 
            value={sellerData.totalListings}
            color="from-blue-500 to-purple-600"
            bgColor="from-blue-50 to-purple-50"
          />
          <DashboardCard 
            icon={<Bed className="h-8 w-8" />} 
            label="Beds Available" 
            value={`${sellerData.bedsAvailable}/${sellerData.totalBeds}`}
            color="from-emerald-500 to-teal-600"
            bgColor="from-emerald-50 to-teal-50"
          />
          <DashboardCard 
            icon={<Users className="h-8 w-8" />} 
            label="Users Interested" 
            value={sellerData.usersInterested}
            color="from-orange-500 to-red-600"
            bgColor="from-orange-50 to-red-50"
            onClick={handleViewInterestedUsers}
            clickable={true}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Applications */}
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <Users className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Recent Applications</h3>
            </div>
            
            <div className="space-y-4">
              {sellerData.recentApplications.map((app) => (
                <div key={app.id} className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 border border-white/30 hover:shadow-lg transition-all duration-300">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                        {app.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{app.user}</p>
                        <p className="text-sm text-gray-500">{app.date}</p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${
                        app.status === 'Approved'
                          ? 'bg-green-100 text-green-700'
                          : app.status === 'Rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {app.status === 'Approved' && <CheckCircle className="h-3 w-3" />}
                      {app.status === 'Pending' && <Clock className="h-3 w-3" />}
                      {app.status === 'Rejected' && <AlertTriangle className="h-3 w-3" />}
                      <span>{app.status}</span>
                    </span>
                  </div>
                  
                  {app.status === 'Pending' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleApplicationAction(app.id, 'Approve')}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-2 px-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleApplicationAction(app.id, 'Reject')}
                        className="flex-1 bg-gradient-to-r from-red-500 to-pink-600 text-white py-2 px-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 text-sm"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Service Requests */}
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl flex items-center justify-center">
                <Wrench className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Service Requests</h3>
            </div>
            
            <div className="space-y-4">
              {sellerData.serviceRequests.map((request) => (
                <div key={request.id} className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 border border-white/30 hover:shadow-lg transition-all duration-300">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-gray-800">{request.name}</h4>
                        <span
                          className={`px-2 py-1 rounded-lg text-xs font-medium ${
                            request.priority === 'High'
                              ? 'bg-red-100 text-red-700'
                              : request.priority === 'Medium'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {request.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{request.message}</p>
                      <p className="text-xs text-gray-500">{request.date}</p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleViewTechnicians(request.id)}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-2 px-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 text-sm flex items-center justify-center space-x-2"
                  >
                    <Wrench className="h-4 w-4" />
                    <span>Find Technicians</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-lg font-semibold">
            © 2025 Colivio | Helping Property Owners Connect with Tenants
          </p>
          <p className="text-green-200 mt-2">
            Trusted Platform • Secure Transactions • 24/7 Support
          </p>
        </div>
      </div>
    </div>
  );
};

// Enhanced Dashboard Card Component
const DashboardCard = ({ icon, label, value, color, bgColor, onClick, clickable = false }) => {
  return (
    <div
      onClick={clickable ? onClick : undefined}
      className={`bg-white/80 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300 ${
        clickable ? 'cursor-pointer transform hover:scale-105' : ''
      }`}
    >
      <div className="flex items-center space-x-4">
        <div className={`w-16 h-16 bg-gradient-to-r ${color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
          {icon}
        </div>
        <div>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
          <p className="text-gray-600 font-medium">{label}</p>
          {clickable && (
            <p className="text-xs text-green-600 font-medium mt-1">Click to view details</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
