export const mockDestinations = [
  {
    id: '1',
    name: 'Bali',
    country: 'Indonesia',
    description: 'A tropical paradise with stunning beaches, rich culture, and incredible temples.',
    image: 'https://images.pexels.com/photos/2166559/pexels-photo-2166559.jpeg?auto=compress&cs=tinysrgb&w=800',
    rating: 4.8,
    price_range: '$800-1500',
    best_time: 'Apr-Oct',
    popular_activities: ['Beach Relaxation', 'Temple Tours', 'Rice Terraces', 'Surfing']
  },
  {
    id: '2',
    name: 'Tokyo',
    country: 'Japan',
    description: 'A fascinating blend of traditional culture and cutting-edge technology.',
    image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg?auto=compress&cs=tinysrgb&w=800',
    rating: 4.9,
    price_range: '$1200-2500',
    best_time: 'Mar-May, Sep-Nov',
    popular_activities: ['Cherry Blossoms', 'Sushi Experiences', 'Modern Architecture', 'Shopping']
  },
  {
    id: '3',
    name: 'Santorini',
    country: 'Greece',
    description: 'Iconic white buildings and breathtaking sunsets over the Aegean Sea.',
    image: 'https://images.pexels.com/photos/161815/santorini-oia-greece-water-161815.jpeg?auto=compress&cs=tinysrgb&w=800',
    rating: 4.7,
    price_range: '$1000-2000',
    best_time: 'Apr-Oct',
    popular_activities: ['Sunset Viewing', 'Wine Tasting', 'Volcanic Tours', 'Photography']
  },
  {
    id: '4',
    name: 'Machu Picchu',
    country: 'Peru',
    description: 'Ancient Incan citadel set high in the Andes Mountains.',
    image: 'https://images.pexels.com/photos/2356045/pexels-photo-2356045.jpeg?auto=compress&cs=tinysrgb&w=800',
    rating: 4.9,
    price_range: '$900-1800',
    best_time: 'May-Sep',
    popular_activities: ['Inca Trail', 'Ruins Exploration', 'Mountain Hiking', 'Cultural Tours']
  }
];

export const mockFlights = [
  {
    id: '1',
    airline: 'Emirates',
    departure: 'New York (JFK)',
    arrival: 'Dubai (DXB)',
    departure_time: '10:30',
    arrival_time: '18:45+1',
    price: 899,
    duration: '12h 15m'
  },
  {
    id: '2',
    airline: 'Singapore Airlines',
    departure: 'New York (JFK)',
    arrival: 'Singapore (SIN)',
    departure_time: '23:55',
    arrival_time: '06:20+2',
    price: 1245,
    duration: '18h 25m'
  }
];

export const mockHotels = [
  {
    id: '1',
    name: 'The Ritz-Carlton Bali',
    location: 'Nusa Dua, Bali',
    rating: 4.8,
    price: 320,
    image: 'https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=800',
    amenities: ['Pool', 'Spa', 'Beach Access', 'WiFi', 'Restaurant']
  },
  {
    id: '2',
    name: 'Alila Villas Uluwatu',
    location: 'Uluwatu, Bali',
    rating: 4.9,
    price: 450,
    image: 'https://images.pexels.com/photos/1134176/pexels-photo-1134176.jpeg?auto=compress&cs=tinysrgb&w=800',
    amenities: ['Infinity Pool', 'Spa', 'Cliff Views', 'WiFi', 'Fine Dining']
  }
];