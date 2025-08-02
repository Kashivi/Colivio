import React, { useEffect, useState } from 'react';

export default function TechnicianDashboard() {
  const [requests, setRequests] = useState([]);

  // Mock data for demonstration
  const mockRequests = [
    {
      _id: '1',
      residentName: 'Sarah Johnson',
      issue: 'Air conditioning not working',
      status: 'Pending'
    },
    {
      _id: '2',
      residentName: 'Emily Chen',
      issue: 'Leaky faucet in kitchen',
      status: 'In Progress'
    },
    {
      _id: '3',
      residentName: 'Maria Rodriguez',
      issue: 'Broken door lock',
      status: 'Pending'
    },
    {
      _id: '4',
      residentName: 'Jessica Williams',
      issue: 'WiFi connection issues',
      status: 'Resolved'
    },
    {
      _id: '5',
      residentName: 'Amanda Davis',
      issue: 'Heater not functioning properly',
      status: 'Rejected'
    },
    {
      _id: '6',
      residentName: 'Lisa Thompson',
      issue: 'Clogged bathroom drain',
      status: 'Resolved'
    },
    {
      _id: '7',
      residentName: 'Rachel Green',
      issue: 'Flickering lights in bedroom',
      status: 'Pending'
    },
    {
      _id: '8',
      residentName: 'Monica Patel',
      issue: 'Washing machine making noise',
      status: 'In Progress'
    }
  ];

  useEffect(() => {
    // Simulate API call with mock data
    setTimeout(() => {
      setRequests(mockRequests);
    }, 500);
  }, []);

  const handleAccept = (id) => {
    const updated = requests.map(req => req._id === id ? { ...req, status: 'In Progress' } : req);
    setRequests(updated);
  };

  const handleReject = (id) => {
    const updated = requests.map(req => req._id === id ? { ...req, status: 'Rejected' } : req);
    setRequests(updated);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white py-4 px-6 text-xl font-semibold shadow">
        Colivio Technician Dashboard
        <span className="float-right text-sm">Welcome, Technician</span>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow border">
          <div className="text-sm text-gray-500">Total Requests</div>
          <div className="text-2xl font-bold">{requests.length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border">
          <div className="text-sm text-gray-500">Pending</div>
          <div className="text-2xl font-bold">{requests.filter(r => r.status === 'Pending').length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow border">
          <div className="text-sm text-gray-500">Completed</div>
          <div className="text-2xl font-bold">{requests.filter(r => r.status === 'Resolved').length}</div>
        </div>
      </div>

      <div className="px-6">
        <div className="text-lg font-semibold mb-3 mt-6">Recent Service Requests</div>
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-100 text-gray-600 text-sm">
              <tr>
                <th className="text-left px-6 py-3">Resident</th>
                <th className="text-left px-6 py-3">Issue</th>
                <th className="text-left px-6 py-3">Status</th>
                <th className="text-left px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req, i) => (
                <tr key={i} className="border-t text-sm">
                  <td className="px-6 py-3">{req.residentName}</td>
                  <td className="px-6 py-3">{req.issue}</td>
                  <td className="px-6 py-3">
                    <span className={`px-3 py-1 rounded-full text-white text-xs font-medium ${
                      req.status === 'Pending' ? 'bg-yellow-500' :
                      req.status === 'In Progress' ? 'bg-blue-500' :
                      req.status === 'Resolved' ? 'bg-green-500' :
                      'bg-red-500'}
                    `}>
                      {req.status}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    {req.status === 'Pending' && (
                      <>
                        <button className="text-green-600 hover:underline mr-3" onClick={() => handleAccept(req._id)}>Accept</button>
                        <button className="text-red-600 hover:underline" onClick={() => handleReject(req._id)}>Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-center text-gray-500 text-xs mt-10 mb-4">
        © 2025 Colivio | Helping Women Find Safe & Comfortable Homes
      </div>
    </div>
  );
}