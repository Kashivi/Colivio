import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const UploadListing = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    location: '',
    rent: '',
    description: '',
    image: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Uploaded listing:', form); // Later: send to backend
    alert('Listing uploaded successfully!');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-600 text-white p-4 shadow">
        <button onClick={() => navigate('/dashboard')} className="text-white font-bold">
          ← Back to Dashboard
        </button>
      </nav>

      <main className="p-6 max-w-2xl mx-auto w-full">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">Upload New Room Listing</h2>
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl shadow-md border border-green-200">
          <input
            name="title"
            placeholder="Room/PG Title"
            value={form.title}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded"
          />
          <input
            name="location"
            placeholder="Location"
            value={form.location}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded"
          />
          <input
            type="number"
            name="rent"
            placeholder="Rent (INR)"
            value={form.rent}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded"
          />
          <input
            name="image"
            placeholder="Image URL"
            value={form.image}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded h-28"
          />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Submit Listing
          </button>
        </form>
      </main>
    </div>
  );
};

export default UploadListing;
