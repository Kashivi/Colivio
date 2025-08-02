import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Listings() {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/listings`);
        setListings(res.data);
      } catch (error) {
        console.error("Error fetching listings:", error);
      }
    };
    fetchListings();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">My Listings</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listings.map((listing) => (
          <div key={listing._id} className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-xl font-bold">{listing.title}</h3>
            <p>{listing.location}</p>
            <p className="text-sm text-gray-600">₹{listing.price}/month</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Listings;
