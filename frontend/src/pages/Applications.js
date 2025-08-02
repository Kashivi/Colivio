import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Applications() {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/applications`);
        setApplications(res.data);
      } catch (error) {
        console.error("Error fetching applications:", error);
      }
    };
    fetchApps();
  }, []);

  const handleApprove = async (id) => {
    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/applications/approve/${id}`);
      alert("Application approved (AI logic can be added here)!");
    } catch (error) {
      console.error("Approval failed:", error);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Applications</h2>
      {applications.map((app) => (
        <div key={app._id} className="border p-4 rounded shadow bg-white mb-4">
          <p><strong>Name:</strong> {app.name}</p>
          <p><strong>Preferred Location:</strong> {app.preferredLocation}</p>
          <button
            onClick={() => handleApprove(app._id)}
            className="mt-2 px-4 py-2 bg-green-600 text-white rounded"
          >
            Approve via AI
          </button>
        </div>
      ))}
    </div>
  );
}

export default Applications;
