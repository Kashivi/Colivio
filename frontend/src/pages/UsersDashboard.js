import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Users, Home, Star, MapPin, Wifi, Car, Coffee, Shield, Heart, Sparkles, CheckCircle, Clock, User, Building, Search } from 'lucide-react';

const mockProperties = {
  noida: [
    { 
      id: 201, 
      name: "Neha Women's PG", 
      type: "PG", 
      location: "Sector 62, Noida",
      priceRange: "₹10,000 - ₹15,000",
      amenities: ["Wi-Fi", "Security", "Meals", "Laundry"],
      photo: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=250&fit=crop",
      rating: 4.8,
      description: "Modern PG with excellent facilities for working women"
    },
    { 
      id: 202, 
      name: "Safe Haven Residency", 
      type: "PG", 
      location: "Golf Course Extension Road",
      priceRange: "₹12,000 - ₹18,000",
      amenities: ["AC", "Gym", "Study Room", "Parking"],
      photo: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=250&fit=crop",
      rating: 4.6,
      description: "Premium accommodation with modern amenities"
    }
  ],
  delhi: [
    { 
      id: 203, 
      name: "Metro Connect Hostel", 
      type: "Hostel", 
      location: "Lajpat Nagar, Delhi",
      priceRange: "₹8,000 - ₹12,000",
      amenities: ["Metro Access", "Common Kitchen", "Wi-Fi", "Security"],
      photo: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=250&fit=crop",
      rating: 4.5,
      description: "Budget-friendly hostel near metro station"
    }
  ],
  gurgaon: [
    { 
      id: 204, 
      name: "Corporate Heights PG", 
      type: "PG", 
      location: "Cyber City, Gurgaon",
      priceRange: "₹15,000 - ₹25,000",
      amenities: ["Shuttle Service", "Gym", "Cafeteria", "Conference Room"],
      photo: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=250&fit=crop",
      rating: 4.9,
      description: "Perfect for corporate professionals"
    }
  ]
};

const mockRoomRecommendations = [
  { 
    id: 301, 
    roomType: "Twin Sharing", 
    rent: "₹12,000/month", 
    availableSpots: 1,
    roommateCompatibility: 94,
    lifestyle: "Early Bird & Organized",
    commonInterests: ["Reading", "Fitness", "Cooking"],
    cleanliness: "High",
    socialLevel: "Moderate",
    studyFriendly: true,
    photo: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=250&fit=crop"
  },
  { 
    id: 302, 
    roomType: "Triple Sharing", 
    rent: "₹10,500/month", 
    availableSpots: 1,
    roommateCompatibility: 89,
    lifestyle: "Social & Creative",
    commonInterests: ["Music", "Art", "Travel"],
    cleanliness: "Moderate",
    socialLevel: "High",
    studyFriendly: false,
    photo: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=250&fit=crop"
  },
  { 
    id: 303, 
    roomType: "Twin Sharing", 
    rent: "₹14,000/month", 
    availableSpots: 1,
    roommateCompatibility: 91,
    lifestyle: "Balanced & Professional",
    commonInterests: ["Career Growth", "Wellness", "Movies"],
    cleanliness: "High",
    socialLevel: "Moderate",
    studyFriendly: true,
    photo: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=250&fit=crop"
  }
];

export default function UsersDashboard() {
  const [user, setUser] = useState(null);
  const [currentStep, setCurrentStep] = useState('welcome');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [availableProperties, setAvailableProperties] = useState([]);
  const [roomRecommendations, setRoomRecommendations] = useState([]);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    // Cleanup function for Omnidimension widget
    const cleanupWidget = () => {
      const widgetScript = document.getElementById('omnidimension-web-widget');
      const container = document.getElementById('omnidimension-widget-container');

      if (widgetScript) widgetScript.remove();
      if (container) container.innerHTML = ''; 

      const iframes = Array.from(document.getElementsByTagName('iframe'));
      iframes.forEach((iframe) => {
        if (iframe.src.includes('omnidim.io')) {
          iframe.remove();
        }
      });

      const buttons = document.querySelectorAll('[id^="omnidimension"]');
      buttons.forEach((el) => el.remove());

      setScriptLoaded(false);
    };

    if (currentStep !== 'flatSurvey' && currentStep !== 'roommateSurvey') {
      cleanupWidget();
    }

    // Event listener for survey completion
    const handleOmnidimensionSurveyComplete = (event) => {
      if (event.detail && event.detail.data) {
        console.log("Survey completed with data:", event.detail.data);
        handleSurveyComplete(event.detail.data); // Pass the payload
      } else {
        console.warn("Survey completion event received without expected data.");
        handleSurveyComplete({}); // Pass an empty object or handle as appropriate
      }
    };

    // Add event listener when component mounts or currentStep changes
    window.addEventListener('surveyCompletion', handleOmnidimensionSurveyComplete);

    // Cleanup event listener when component unmounts or currentStep changes
    return () => {
      window.removeEventListener('surveyCompletion', handleOmnidimensionSurveyComplete);
    };
  }, [currentStep]); // Depend on currentStep to manage event listener lifecycle

  const loadOmnidimensionScript = (secretKey, callback) => {
    const existingScript = document.getElementById('omnidimension-web-widget');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'omnidimension-web-widget';
    script.src = `https://backend.omnidim.io/web_widget.js?secret_key=${secretKey}`;
    script.async = true;
    
    script.onload = () => {
      setScriptLoaded(true);
      if (window.Omnidimension) {
        window.Omnidimension.initWidget({
          containerId: "omnidimension-widget-container"
        });
      }
      if (callback) callback();
    };
    
    script.onerror = () => {
      console.error('Failed to load Omnidimension script');
      setScriptLoaded(false);
    };

    document.head.appendChild(script);
  };

  const handleStartFlatSurvey = () => {
    setCurrentStep('flatSurvey');
    loadOmnidimensionScript('f10cdda7f782a73a177aa69218dcaf7e', () => {
      console.log('Flat survey script loaded successfully');
    });
  };

  const handlePropertySelection = (property) => {
    setSelectedProperty(property);
    setCurrentStep('roommateSurvey');
    loadOmnidimensionScript('0518fdac57efdf0a53d1251a29186f31', () => {
      console.log('Roommate survey script loaded successfully');
    });
  };

  const fetchRoomRecommendations = async (surveyData) => {
    try {
      // In a real application, you would send surveyData to your backend
      // and get actual room recommendations. For this example, we use mock data.
      console.log("Fetching room recommendations with survey data:", surveyData);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000)); 
      setRoomRecommendations(mockRoomRecommendations);
    } catch (err) {
      console.error("Failed to fetch recommendations:", err);
    }
  };

  const handleSurveyComplete = (payload) => {
    setCurrentStep('analyzing');
    setTimeout(() => {
      if (currentStep === 'flatSurvey') {
        setAvailableProperties(mockProperties.noida); // Assuming Noida for mock data
        setCurrentStep('propertySelection');
      } else if (currentStep === 'roommateSurvey') {
        fetchRoomRecommendations(payload);
        setCurrentStep('roomRecommendations');
      }
    }, 2000);
  };

  const handleBookRoom = (roomId) => {
    alert(`Booking request for room ID ${roomId} submitted successfully! You'll be connected with compatible roommates once confirmed.`);
  };

  const getCompatibilityColor = (score) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 80) return 'text-blue-500';
    return 'text-yellow-500';
  };

  const getCompatibilityBg = (score) => {
    if (score >= 90) return 'bg-green-100';
    if (score >= 80) return 'bg-blue-100';
    return 'bg-yellow-100';
  };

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
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                colivio
              </h1>
            </div>
            <div className="text-gray-700 font-medium">
              Welcome Ananya,
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        {currentStep === 'welcome' && (
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl mb-6 shadow-2xl transform hover:scale-110 transition-transform duration-300">
              <Sparkles className="h-12 w-12 text-white animate-pulse" />
            </div>
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Find Your Perfect Living Space & Compatible Roommates
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Our AI-powered system first helps you find the right accommodation, then matches you with compatible roommates while protecting your privacy.
            </p>
            
            <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/50 max-w-md mx-auto">
              <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full mx-auto mb-6">
                <Search className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-semibold mb-4">Ready to Start?</h3>
              <p className="text-gray-600 mb-6">
                Step 1: Find your ideal accommodation<br/>
                Step 2: Get matched with compatible roommates
              </p>
              <button
                onClick={handleStartFlatSurvey}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 rounded-2xl font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
              >
                Find My Perfect Place
              </button>
            </div>
          </div>
        )}

        {/* AI Survey Interface */}
        {(currentStep === 'flatSurvey' || currentStep === 'roommateSurvey') && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto transform animate-in">

            
              <div className="text-center mb-6">
                <div className="text-sm text-gray-500 mb-4">
                  {currentStep === 'flatSurvey' ? 'Finding Your Perfect Place' : 'Finding Compatible Roommates'}
                </div>
                
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  {currentStep === 'flatSurvey' 
                    ? 'Tell us about your accommodation preferences' 
                    : 'Let us know about your lifestyle and preferences'
                  }
                </h3>

                {scriptLoaded ? (
                  <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
                    AI Survey is now active! Please complete the questionnaire below.
                  </div>
                ) : (
                  <div className="bg-blue-100 text-blue-700 p-3 rounded-lg mb-4">
                    Loading AI Survey... Please wait.
                  </div>
                )}
              </div>

              {/* The Omnidimension widget will be injected here */}
              <div id="omnidimension-widget-container" className="min-h-[400px]">
                {!scriptLoaded && (
                  <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
                  </div>
                )}
              </div>

              {/* Manual completion button for testing */}
              <div className="text-center mt-6">
                <button
                  onClick={handleSurveyComplete} // This will now receive an empty object as payload for testing
                  className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Skip Survey (For Testing)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Analyzing State */}
        {currentStep === 'analyzing' && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-8 animate-spin">
              <Sparkles className="h-12 w-12 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              {selectedProperty ? 'Finding Compatible Roommates...' : 'Finding Perfect Properties...'}
            </h3>
            <p className="text-gray-600">
              {selectedProperty ? 'Analyzing compatibility based on your preferences' : 'Matching properties based on your requirements'}
            </p>
          </div>
        )}

        {/* Property Selection */}
        {currentStep === 'propertySelection' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Perfect Properties for You</h2>
              <p className="text-gray-600">Choose a property to find compatible roommates</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableProperties.map(property => (
                <div key={property.id} className="bg-white/80 backdrop-blur-lg rounded-2xl overflow-hidden shadow-xl border border-white/50 hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                  <div className="relative">
                    <img 
                      src={property.photo} 
                      alt={property.name} 
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-lg rounded-xl px-3 py-1">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-semibold">{property.rating}</span>
                      </div>
                    </div>
                    <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-xl text-sm font-semibold">
                      {property.type}
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{property.name}</h3>
                    
                    <div className="flex items-center text-gray-500 text-sm mb-3">
                      <MapPin className="h-4 w-4 mr-1" />
                      {property.location}
                    </div>

                    <div className="text-lg font-bold text-green-600 mb-3">
                      {property.priceRange}
                    </div>

                    <p className="text-gray-600 text-sm mb-4">{property.description}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {property.amenities.map((amenity, idx) => (
                        <span key={idx} className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg text-xs flex items-center">
                          {amenity === 'Wi-Fi' && <Wifi className="h-3 w-3 mr-1" />}
                          {amenity === 'Parking' && <Car className="h-3 w-3 mr-1" />}
                          {amenity === 'Security' && <Shield className="h-3 w-3 mr-1" />}
                          {amenity}
                        </span>
                      ))}
                    </div>

                    <button 
                      onClick={() => handlePropertySelection(property)}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                    >
                      Select This Property
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Room Recommendations with Privacy */}
        {currentStep === 'roomRecommendations' && (
          <div className="space-y-12">
            {/* Success Message */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-3xl p-8 text-center shadow-2xl">
              <CheckCircle className="h-16 w-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">Perfect Matches Found!</h2>
              <p className="text-xl opacity-90">
                Available rooms at {selectedProperty?.name} with compatible roommates
              </p>
            </div>

            {/* Available Rooms with Compatibility */}
            <div>
              <div className="flex items-center space-x-3 mb-8">
                <Users className="h-8 w-8 text-green-600" />
                <h2 className="text-3xl font-bold text-gray-800">Available Rooms with Compatible Roommates</h2>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roomRecommendations.map(room => (
                  <div key={room.id} className="bg-white/80 backdrop-blur-lg rounded-2xl overflow-hidden shadow-xl border border-white/50 hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                    <div className="relative">
                      <img 
                        src={room.photo} 
                        alt={room.roomType} 
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-lg rounded-xl px-3 py-1">
                        <div className="text-sm font-semibold text-green-600">
                          {room.availableSpots} spot{room.availableSpots > 1 ? 's' : ''} left
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{room.roomType}</h3>

                      <div className={`${getCompatibilityBg(room.roommateCompatibility)} rounded-xl p-3 mb-4 text-center`}>
                        <div className={`text-2xl font-bold ${getCompatibilityColor(room.roommateCompatibility)}`}>
                          {room.roommateCompatibility}%
                        </div>
                        <div className="text-sm text-gray-600">Roommate Compatibility</div>
                      </div>

                      <div className="space-y-3 mb-4">
                        <div>
                          <span className="font-semibold text-gray-700">Lifestyle:</span>
                          <p className="text-gray-600 text-sm">{room.lifestyle}</p>
                        </div>
                        
                        <div>
                          <span className="font-semibold text-gray-700">Common Interests:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {room.commonInterests.map((interest, idx) => (
                              <span key={idx} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg text-xs">
                                {interest}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="font-semibold">Cleanliness:</span> {room.cleanliness}
                          </div>
                          <div>
                            <span className="font-semibold">Social Level:</span> {room.socialLevel}
                          </div>
                          <div className="col-span-2">
                            <span className="font-semibold">Study Friendly:</span> {room.studyFriendly ? 'Yes' : 'No'}
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50 p-3 rounded-lg mb-4">
                        <p className="text-xs text-gray-600 text-center">
                          🔒 Your privacy is protected. Personal details will only be shared after mutual consent.
                        </p>
                      </div>

                      <button 
                        onClick={() => handleBookRoom(room.id)}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                      >
                        Book This Room
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-lg font-semibold">
            © 2025 Colivio | Helping Women Find Safe & Compatible Living Spaces
          </p>
          <p className="text-green-200 mt-2">
            Privacy-First • AI-Powered • Trusted by thousands
          </p>
        </div>
      </div>
    </div>
  );
}