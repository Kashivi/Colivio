import React, { useEffect, useState } from 'react';
import { Users, Home, Bed, Plus, Bell, Settings, User, Heart, Sparkles, CheckCircle, Clock, AlertTriangle, Wrench, X, ArrowLeft } from 'lucide-react';

const SellerDashboard = () => {
  const [sellerData, setSellerData] = useState(null);
  const [showInterestedUsers, setShowInterestedUsers] = useState(false);
  const [showTechnicianModal, setShowTechnicianModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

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
          { id: 'APP102', status: 'Approved', user: 'Sneha Patel', date: '1 day ago', avatar: 'SP' },
          { id: 'APP103', status: 'Rejected', user: 'Priya Singh', date: '2 days ago', avatar: 'PS' },
        ],
        interestedUsers: [
          { id: 'IU001', name: 'Anjali Sharma', email: 'anjali.sharma@email.com', phone: '+91 98765 43210', avatar: 'AS', date: '2 hours ago' },
          { id: 'IU002', name: 'Kavya Reddy', email: 'kavya.reddy@email.com', phone: '+91 87654 32109', avatar: 'KR', date: '1 day ago' },
          { id: 'IU003', name: 'Meera Joshi', email: 'meera.joshi@email.com', phone: '+91 76543 21098', avatar: 'MJ', date: '2 days ago' },
          { id: 'IU004', name: 'Riya Gupta', email: 'riya.gupta@email.com', phone: '+91 65432 10987', avatar: 'RG', date: '3 days ago' },
          { id: 'IU005', name: 'Sakshi Verma', email: 'sakshi.verma@email.com', phone: '+91 54321 09876', avatar: 'SV', date: '4 days ago' },
        ],
        serviceRequests: [
          { 
            id: 'SR001', 
            name: 'Plumbing Issue in Room 203', 
            message: 'Water leakage reported by tenant. Needs immediate attention.',
            priority: 'High',
            date: '1 hour ago',
            assignedTechnician: null
          },
          { 
            id: 'SR002', 
            name: 'AC not working in Room 105', 
            message: 'Air conditioning unit stopped working. Technician required urgently.',
            priority: 'Medium',
            date: '3 hours ago',
            assignedTechnician: 'Rajesh Kumar (AC Specialist)'
          },
          { 
            id: 'SR003', 
            name: 'Wi-Fi connectivity issues', 
            message: 'Multiple tenants reporting slow internet speeds in common areas.',
            priority: 'Low',
            date: '1 day ago',
            assignedTechnician: null
          },
        ],
        availableTechnicians: [
          { id: 'T001', name: 'Rajesh Kumar', specialty: 'AC/Electrical', rating: 4.8, phone: '+91 99887 76655' },
          { id: 'T002', name: 'Suresh Patel', specialty: 'Plumbing', rating: 4.9, phone: '+91 88776 65544' },
          { id: 'T003', name: 'Vikram Singh', specialty: 'Network/IT', rating: 4.7, phone: '+91 77665 54433' },
          { id: 'T004', name: 'Amit Sharma', specialty: 'General Repair', rating: 4.6, phone: '+91 66554 43322' },
        ],
      };
      setSellerData(mockData);
    };

    fetchData();
  }, []);

  const handleAddListing = () => {
    alert('Redirecting to Add Listing page...');
  };

  const handleViewInterestedUsers = () => {
    setShowInterestedUsers(true);
  };

  const handleAssignTechnician = (request) => {
    setSelectedRequest(request);
    setShowTechnicianModal(true);
  };

  const handleTechnicianAssignment = (technician) => {
    setSellerData(prev => ({
      ...prev,
      serviceRequests: prev.serviceRequests.map(req =>
        req.id === selectedRequest.id
          ? { ...req, assignedTechnician: `${technician.name} (${technician.specialty})` }
          : req
      )
    }));
    setShowTechnicianModal(false);
    setSelectedRequest(null);
    alert(`${technician.name} has been assigned to the request.`);
  };

  const handleApplicationAction = (appId, action) => {
    alert(`${action} application ${appId}`);
  };

  const handleContactUser = (user) => {
    alert(`Contacting ${user.name} at ${user.phone}`);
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

  // Interested Users Modal
  if (showInterestedUsers) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <div className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowInterestedUsers(false)}
                className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center hover:shadow-lg transform hover:scale-105 transition-all duration-300"
              >
                <ArrowLeft className="h-5 w-5 text-white" />
              </button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  Interested Users
                </h1>
                <p className="text-sm text-gray-500">{sellerData.interestedUsers.length} users interested in your property</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="grid gap-6">
            {sellerData.interestedUsers.map((user) => (
              <div key={user.id} className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      {user.avatar}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{user.name}</h3>
                      <p className="text-gray-600">{user.email}</p>
                      <p className="text-gray-600">{user.phone}</p>
                      <p className="text-sm text-gray-500">Interested {user.date}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleContactUser(user)}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                  >
                    Contact
                  </button>
                </div>
              </div>
            ))}
          </div>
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
              {sellerData.recentApplications.length > 0 ? (
                sellerData.recentApplications.map((app) => (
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
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {app.status === 'Approved' && <CheckCircle className="h-3 w-3" />}
                        {app.status === 'Rejected' && <AlertTriangle className="h-3 w-3" />}
                        <span>{app.status}</span>
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No recent applications</p>
                </div>
              )}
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
                      {request.assignedTechnician && (
                        <p className="text-sm text-green-600 font-medium mt-2">
                          Assigned to: {request.assignedTechnician}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleAssignTechnician(request)}
                    className={`w-full py-2 px-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 text-sm flex items-center justify-center space-x-2 ${
                      request.assignedTechnician
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                        : 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
                    }`}
                  >
                    <Wrench className="h-4 w-4" />
                    <span>{request.assignedTechnician ? 'Reassign Technician' : 'Assign Technician'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Technician Assignment Modal */}
      {showTechnicianModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-96 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Assign Technician</h3>
              <button
                onClick={() => setShowTechnicianModal(false)}
                className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="mb-4 p-4 bg-gray-50 rounded-2xl">
              <h4 className="font-semibold text-gray-800">{selectedRequest?.name}</h4>
              <p className="text-sm text-gray-600">{selectedRequest?.message}</p>
            </div>

            <div className="space-y-3">
              {sellerData.availableTechnicians.map((technician) => (
                <div
                  key={technician.id}
                  onClick={() => handleTechnicianAssignment(technician)}
                  className="p-4 border border-gray-200 rounded-2xl hover:border-green-300 hover:bg-green-50 cursor-pointer transition-all duration-300"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-semibold text-gray-800">{technician.name}</h5>
                      <p className="text-sm text-gray-600">{technician.specialty}</p>
                      <p className="text-sm text-gray-500">{technician.phone}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1">
                        <span className="text-yellow-500">★</span>
                        <span className="font-semibold">{technician.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
