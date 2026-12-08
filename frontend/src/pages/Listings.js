import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api';
import { apiError } from '../auth';

const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function Listings() {
  const [listings, setListings] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/api/listings', { params: { mine: true } });
      setListings(data);
    } catch (err) {
      setError(apiError(err, 'Could not load your listings.'));
      setListings([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = async (id, changes) => {
    try {
      const { data } = await api.patch(`/api/listings/${id}`, changes);
      setListings((ls) => ls.map((l) => (l._id === id ? { ...l, ...data } : l)));
    } catch (err) {
      setError(apiError(err, 'Could not update the listing.'));
    }
  };

  const remove = async (listing) => {
    if (!window.confirm(`Delete "${listing.title}"? Its applications will be deleted too.`)) return;
    try {
      await api.delete(`/api/listings/${listing._id}`);
      setListings((ls) => ls.filter((l) => l._id !== listing._id));
    } catch (err) {
      setError(apiError(err, 'Could not delete the listing.'));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">My Listings</h2>
          <Link to="/upload-listing" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
            + Add listing
          </Link>
        </div>
        {error && <p className="text-red-600 mb-4">{error}</p>}
        {listings === null && <p className="text-gray-500">Loading…</p>}
        {listings?.length === 0 && !error && (
          <p className="text-gray-600">You have no listings yet. Add your first one to start receiving applications.</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {listings?.map((listing) => (
            <div key={listing._id} className="border rounded-lg shadow-md bg-white overflow-hidden">
              {listing.images?.[0] && <img src={listing.images[0]} alt={listing.title} className="w-full h-40 object-cover" />}
              <div className="p-4 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xl font-bold">{listing.title}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${listing.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                    {listing.status}
                  </span>
                </div>
                <p className="text-gray-600">{[listing.area, listing.city].filter(Boolean).join(', ')}</p>
                <p className="text-sm text-gray-700">{rupees(listing.rent)}/month · {listing.roomType}</p>
                <div className="flex items-center gap-2 text-sm">
                  <span>Beds available:</span>
                  <button className="px-2 border rounded" disabled={listing.availableBeds <= 0} onClick={() => update(listing._id, { availableBeds: listing.availableBeds - 1 })}>−</button>
                  <span className="font-semibold">{listing.availableBeds}/{listing.totalBeds}</span>
                  <button className="px-2 border rounded" disabled={listing.availableBeds >= listing.totalBeds} onClick={() => update(listing._id, { availableBeds: listing.availableBeds + 1 })}>+</button>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => update(listing._id, { status: listing.status === 'active' ? 'inactive' : 'active' })}
                    className="text-sm px-3 py-1 rounded border border-green-600 text-green-700 hover:bg-green-50"
                  >
                    {listing.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <button onClick={() => remove(listing)} className="text-sm px-3 py-1 rounded border border-red-500 text-red-600 hover:bg-red-50">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Listings;
