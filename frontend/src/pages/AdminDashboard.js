import React, { useEffect, useState } from 'react';
import { Users, Building, Wrench, Shield, Heart, Sparkles, CheckCircle, AlertTriangle, TrendingUp, Activity, Settings, UserCheck, UserX, Eye, Ban } from 'lucide-react';

const AdminDashboard = () => {
  const [adminData, setAdminData] = useState(null);
  const [selectedTab, setSelectedTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      // Mock admin data - in real app, this would come from API
      const mockData = {
        adminName: 'System Administrator',
        totalUsers: 1247,
        totalSellers: 89,
        totalTechnicians: 156,
        totalProperties: 234,
        activeListings: 189,
        pendingApprovals: 23,
        systemHealth: 'Excellent',
        recentUsers: [
          { id: 'U001', name: 'Ananya Sharma', email: 'ananya@example.com', type: 'User', status: 'Active', joinDate: '2 hours ago' },
          { id: 'S001', name: 'Neha Properties', email: 'neha@example.com', type: 'Seller', status: 'Pending', joinDate: '5 hours ago' },
          { id: 'T001', name: 'Rajesh Kumar', email: 'rajesh@tech.com', type: 'Technician', status: 'Active', joinDate: '1 day ago' },
          { id: 'U002', name: 'Priya Singh', email: 'priya@example.com', type: 'User', status: 'Active', joinDate: '2 days ago' },
        ],
        systemAlerts: [
          { id: 'A001', type: 'warning', message: 'High server load detected', time: '10 minutes ago' },
          { id: 'A002', type: 'info', message: 'Database backup completed successfully', time: '2 hours ago' },
          { id: 'A003', type: 'success', message: 'New property verification completed', time: '4 hours ago' },
        ],
        platformStats: {
          totalRevenue: '₹2,45,000',
          monthlyGrowth: '+12.5%',
          activeProperties: 189,
          successfulMatches: 456,
          userSatisfaction: '94%',
        },
        pendingApprovals: [
          { id: 'PA001', type: 'Property', name: 'Green Valley PG', owner: 'Suresh Patel', submitted: '2 hours ago' },
          { id: 'PA002', type: 'Technician', name: 'Amit Sharma', skill: 'Electrical', submitted: '5 hours ago' },
          { id: 'PA003', type: 'Property', name: 'Safe Haven Hostel', owner: 'Meera Joshi', submitted: '1 day ago' },
        ],
      };
      setAdminData(mockData);
    };

    fetchData();
  }, []);

  const handleUserAction = (userId, action) => {
    alert(`${action} user ${userId}`);
  };

  const handleApproval = (approvalId, action) => {
    alert(`${action} approval ${approvalId}`);
  };

  if (!adminData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-4 animate-spin">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 text-lg">Loading admin dashboard...</p>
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
                <p className="text-sm text-gray-500">Admin Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full flex items-center justify-center">
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <span className="text-gray-700 font-medium">Welcome, {adminData.adminName}!</span>
              </div>
              <button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold px-6 py-2 rounded-2xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center space-x-2">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl mb-6 shadow-2xl transform hover:scale-110 transition-transform duration-300">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-4xl font-bold text-gray-800 mb-2">
            System Administration
          </h2>
          <p className="text-xl text-gray-600">
            Monitor and manage the Colivio platform
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center mb-8 bg-white/80 backdrop-blur-lg rounded-2xl p-2 shadow-xl border border-white/50">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'users', label: 'User Management', icon: Users },
            { id: 'approvals', label: 'Approvals', icon: CheckCircle },
            { id: 'system', label: 'System Health', icon: Shield },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                selectedTab === tab.id
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-green-50 hover:text-green-600'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {selectedTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <DashboardCard 
                icon={<Users className="h-8 w-8" />} 
                label="Total Users" 
                value={adminData.totalUsers}
                color="from-blue-500 to-purple-600"
                bgColor="from-blue-50 to-purple-50"
              />
              <DashboardCard 
                icon={<Building className="h-8 w-8" />} 
                label="Properties Listed" 
                value={adminData.totalProperties}
                color="from-emerald-500 to-teal-600"
                bgColor="from-emerald-50 to-teal-50"
              />
              <DashboardCard 
                icon={<Wrench className="h-8 w-8" />} 
                label="Technicians" 
                value={adminData.totalTechnicians}
                color="from-orange-500 to-red-600"
                bgColor="from-orange-50 to-red-50"
              />
              <DashboardCard 
                icon={<TrendingUp className="h-8 w-8" />} 
                label="Monthly Growth" 
                value={adminData.platformStats.monthlyGrowth}
                color="from-green-500 to-emerald-600"
                bgColor="from-green-50 to-emerald-50"
              />
            </div>

            {/* Platform Stats */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
                <Activity className="h-6 w-6 text-green-600" />
                <span>Platform Analytics</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl">
                  <div className="text-3xl font-bold text-green-600">{adminData.platformStats.totalRevenue}</div>
                  <div className="text-gray-600">Total Revenue</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
                  <div className="text-3xl font-bold text-blue-600">{adminData.platformStats.successfulMatches}</div>
                  <div className="text-gray-600">Successful Matches</div>
                </div>
                <div className="text-center p-6 bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl">
                  <div className="text-3xl font-bold text-orange-600">{adminData.platformStats.userSatisfaction}</div>
                  <div className="text-gray-600">User Satisfaction</div>
                </div>
              </div>
            </div>

            {/* System Alerts */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
                <span>System Alerts</span>
              </h3>
              <div className="space-y-4">
                {adminData.systemAlerts.map((alert) => (
                  <div key={alert.id} className={`p-4 rounded-2xl border-l-4 ${
                    alert.type === 'warning' ? 'bg-yellow-50 border-yellow-400' :
                    alert.type === 'success' ? 'bg-green-50 border-green-400' :
                    'bg-blue-50 border-blue-400'
                  }`}>
                    <div className="flex justify-between items-center">
                      <p className="font-medium text-gray-800">{alert.message}</p>
                      <span className="text-sm text-gray-500">{alert.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* User Management Tab */}
        {selectedTab === 'users' && (
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
              <Users className="h-6 w-6 text-blue-600" />
              <span>Recent User Activity</span>
            </h3>
            <div className="space-y-4">
              {adminData.recentUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 bg-white/70 rounded-2xl border border-white/30">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">{user.name}</h4>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                          user.type === 'User' ? 'bg-blue-100 text-blue-700' :
                          user.type === 'Seller' ? 'bg-green-100 text-green-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {user.type}
                        </span>
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                          user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {user.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">{user.joinDate}</span>
                    <button
                      onClick={() => handleUserAction(user.id, 'View')}
                      className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleUserAction(user.id, 'Suspend')}
                      className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      <Ban className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Approvals Tab */}
        {selectedTab === 'approvals' && (
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <span>Pending Approvals ({adminData.pendingApprovals.length})</span>
            </h3>
            <div className="space-y-4">
              {adminData.pendingApprovals.map((approval) => (
                <div key={approval.id} className="flex items-center justify-between p-4 bg-white/70 rounded-2xl border border-white/30">
                  <div>
                    <h4 className="font-semibold text-gray-800">{approval.name}</h4>
                    <p className="text-sm text-gray-600">
                      {approval.type} {approval.owner && `by ${approval.owner}`} {approval.skill && `- ${approval.skill}`}
                    </p>
                    <span className="text-xs text-gray-500">Submitted {approval.submitted}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleApproval(approval.id, 'Approve')}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center space-x-1"
                    >
                      <UserCheck className="h-4 w-4" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleApproval(approval.id, 'Reject')}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-1"
                    >
                      <UserX className="h-4 w-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* System Health Tab */}
        {selectedTab === 'system' && (
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
              <Shield className="h-6 w-6 text-green-600" />
              <span>System Health Monitor</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-green-50 rounded-2xl">
                <h4 className="font-semibold text-gray-800 mb-2">Database Status</h4>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-green-700">Online - Excellent Performance</span>
                </div>
              </div>
              <div className="p-6 bg-blue-50 rounded-2xl">
                <h4 className="font-semibold text-gray-800 mb-2">Server Load</h4>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-blue-700">Normal - 45% CPU Usage</span>
                </div>
              </div>
              <div className="p-6 bg-purple-50 rounded-2xl">
                <h4 className="font-semibold text-gray-800 mb-2">API Response Time</h4>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span className="text-purple-700">Fast - 120ms Average</span>
                </div>
              </div>
              <div className="p-6 bg-orange-50 rounded-2xl">
                <h4 className="font-semibold text-gray-800 mb-2">Storage Usage</h4>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="text-orange-700">Good - 67% Used</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-lg font-semibold">
            © 2025 Colivio | System Administration Panel
          </p>
          <p className="text-green-200 mt-2">
            Secure Platform • Advanced Analytics • 24/7 Monitoring
          </p>
        </div>
      </div>
    </div>
  );
};

// Enhanced Dashboard Card Component
const DashboardCard = ({ icon, label, value, color, bgColor }) => {
  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center space-x-4">
        <div className={`w-16 h-16 bg-gradient-to-r ${color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
          {icon}
        </div>
        <div>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
          <p className="text-gray-600 font-medium">{label}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;