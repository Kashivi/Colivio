import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const mockProperties = [
    {
        id: 1,
        name: "Sakshi's Residence",
        location: "Vasant Kunj, New Delhi",
        rent: "₹10,000",
        description: "A cozy apartment with a beautiful balcony and easy access to local markets.",
        photo: "https://placehold.co/600x400/DBEAFE/1E3A8A?text=Property+1"
    },
    {
        id: 2,
        name: "Green Meadows PG",
        location: "Dwarka, New Delhi",
        rent: "₹8,500",
        description: "A secure and well-maintained PG with all modern amenities and a friendly environment.",
        photo: "https://placehold.co/600x400/FEE2E2/991B1B?text=Property+2"
    },
    {
        id: 3,
        name: "The Grand Colivio",
        location: "Rajouri Garden, New Delhi",
        rent: "₹14,000",
        description: "Spacious private rooms with premium services and a community lounge.",
        photo: "https://placehold.co/600x400/D1FAE5/065F46?text=Property+3"
    },
];

export default function PropertyList() {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // Simulate fetching properties from an API
        setTimeout(() => {
            setProperties(mockProperties);
            setLoading(false);
        }, 1000);
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            {/* Header */}
            <div className="bg-green-600 text-white py-4 px-6 text-xl font-semibold shadow flex justify-between items-center">
                <span>Colivio Properties</span>
                <button
                    onClick={() => navigate('/user-dashboard')}
                    className="bg-transparent border border-white text-white text-sm py-1 px-4 rounded-full hover:bg-white hover:text-green-600 transition-colors"
                >
                    Back to Dashboard
                </button>
            </div>

            <div className="p-6">
                <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Available Properties in Delhi</h1>

                {loading ? (
                    <div className="text-center text-gray-600">Loading properties...</div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {properties.map(property => (
                            <div key={property.id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 transition-transform hover:scale-105 duration-200">
                                <img src={property.photo} alt={property.name} className="w-full h-48 object-cover" />
                                <div className="p-4">
                                    <h2 className="text-xl font-semibold text-gray-800">{property.name}</h2>
                                    <p className="flex items-center text-sm text-gray-600 mt-1">
                                        {/* Inline SVG for Locate icon */}
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 mr-1 text-green-600"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                                        {property.location}
                                    </p>
                                    <p className="flex items-center text-lg font-bold text-green-600 mt-2">
                                        {/* Inline SVG for IndianRupee icon */}
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M6 3h12" /><path d="M6 8h12" /><path d="m6 13 8.5 8" /><path d="M10 13a4 4 0 0 1 0 8H6" /></svg>
                                        {property.rent}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">{property.description}</p>
                                    <button
                                        onClick={() => alert(`Viewing details for ${property.name}`)}
                                        className="mt-4 w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
                                    >
                                        View Details
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="fixed bottom-0 left-0 right-0 bg-green-600 text-white text-center py-3 text-sm">
                © 2025 Colivio | Helping Women Find Safe & Comfortable Homes
            </div>
        </div>
    );
}
