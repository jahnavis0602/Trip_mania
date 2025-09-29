# 🌍 AI-Powered Travel Itinerary System

A comprehensive travel planning application that uses **Retrieval-Augmented Generation (RAG)** and real travel APIs to create personalized itineraries with intelligent recommendations.

## 🚀 Features

### Core Functionality
- **AI-Powered Itinerary Generation** using OpenAI GPT-4 with RAG
- **Real Travel Data Integration** (Flights, Hotels, Weather, Places)
- **Firebase Authentication** with Google Sign-in
- **Firestore Database** for user profiles and trip storage
- **Vector Database** (Pinecone) for travel knowledge retrieval
- **Beautiful Mantine UI** with responsive design

### Advanced Features
- **Smart Content Ingestion** from travel blogs, Wikipedia, and POI databases
- **Weather-Aware Planning** with OpenWeatherMap integration
- **Flight & Hotel Search** via Amadeus Travel API
- **Local Insights** from Google Places API
- **Personalized Recommendations** based on user preferences
- **Trip Sharing & Export** functionality

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React Client  │────│   Firebase Auth  │────│   Firestore DB  │
│   (Mantine UI)  │    │   & Functions    │    │   (User Data)   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                        │
         ▼                        ▼
┌─────────────────┐    ┌──────────────────┐
│   RAG Service   │────│   Vector Store   │
│   (LangChain)   │    │   (Pinecone)     │
└─────────────────┘    └──────────────────┘
         │
         ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   OpenAI API    │    │   Travel APIs    │    │  Content APIs   │
│   (GPT-4)       │    │ (Amadeus, etc.)  │    │ (Wikipedia, etc)│
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **React 18** with JavaScript (no TypeScript complexity)
- **Mantine UI** for beautiful, accessible components
- **React Router** for navigation
- **Axios** for API calls

### Backend Services
- **Firebase Authentication** for user management
- **Firestore** for data storage
- **OpenAI GPT-4** for itinerary generation
- **Pinecone** for vector storage and similarity search
- **LangChain** for RAG pipeline orchestration

### APIs & Data Sources
- **Amadeus Travel API** - Flights, hotels, activities
- **Google Places API** - POI data and local insights
- **OpenWeatherMap** - Weather forecasts
- **Wikipedia API** - Destination information
- **Travel Blogs** - Curated local content

## 📦 Installation

### Prerequisites
- Node.js 18+
- Firebase project
- API keys for OpenAI, Pinecone, Amadeus, Google Places, OpenWeatherMap

### Setup Steps

1. **Clone the repository:**
```bash
git clone <your-repo-url>
cd travel-itinerary-system
npm install
```

2. **Configure environment variables:**
```bash
cp .env.example .env
```

Fill in your API keys in `.env`:
```env
# Firebase (already configured)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=trip-mania-c9753.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=trip-mania-c9753

# OpenAI
VITE_OPENAI_API_KEY=your_openai_api_key

# Pinecone
VITE_PINECONE_API_KEY=your_pinecone_api_key
VITE_PINECONE_ENVIRONMENT=your_pinecone_environment

# Travel APIs
VITE_AMADEUS_API_KEY=your_amadeus_api_key
VITE_AMADEUS_API_SECRET=your_amadeus_secret
VITE_GOOGLE_PLACES_API_KEY=your_google_places_api_key
VITE_OPENWEATHER_API_KEY=your_openweather_api_key
```

3. **Set up Firebase:**
- Enable Authentication (Email/Password + Google)
- Create Firestore database
- Deploy security rules from `firestore.rules`

4. **Set up Pinecone:**
- Create a Pinecone index named `travel-knowledge`
- Dimension: 1536 (for OpenAI embeddings)
- Metric: cosine

5. **Run the application:**
```bash
npm run dev
```

## 🔑 API Keys Setup Guide

### 1. OpenAI API
- Visit [OpenAI Platform](https://platform.openai.com/)
- Create account and generate API key
- Add billing information for usage

### 2. Pinecone
- Sign up at [Pinecone](https://www.pinecone.io/)
- Create a new index with:
  - Name: `travel-knowledge`
  - Dimensions: 1536
  - Metric: cosine

### 3. Amadeus Travel API
- Register at [Amadeus for Developers](https://developers.amadeus.com/)
- Create a new app to get API key and secret
- Start with test environment

### 4. Google Places API
- Go to [Google Cloud Console](https://console.cloud.google.com/)
- Enable Places API
- Create credentials (API key)
- Restrict key to Places API

### 5. OpenWeatherMap
- Sign up at [OpenWeatherMap](https://openweathermap.org/api)
- Get free API key (1000 calls/day)
- Upgrade for more usage

## 🎯 Usage

### Basic Trip Planning
1. **Sign up/Login** with email or Google
2. **Open AI Planner** from the homepage
3. **Enter destination** and preferences
4. **Generate itinerary** with real-time data
5. **Save and share** your trip

### Advanced Features
- **Weather Integration**: Automatic weather considerations
- **Flight Search**: Real flight options with booking links
- **Hotel Recommendations**: Curated accommodation options
- **Local Insights**: AI-powered local tips and hidden gems
- **Budget Optimization**: Smart budget allocation across activities

## 🔒 Security & Privacy

- **Firebase Security Rules** protect user data
- **API Key Protection** via environment variables
- **User Data Isolation** - users only access their own data
- **Secure Authentication** with Firebase Auth
- **HTTPS Everywhere** for secure communication

## 💰 Cost Considerations

### API Usage Costs (Estimated Monthly)
- **OpenAI GPT-4**: $20-100 (depending on usage)
- **Pinecone**: $70+ (for production index)
- **Amadeus**: Free tier available, then pay-per-use
- **Google Places**: $2-20 (depending on requests)
- **OpenWeatherMap**: Free tier (1000 calls/day)

### Optimization Tips
- Implement caching for repeated queries
- Use cheaper models for simple tasks
- Batch API requests where possible
- Monitor usage with dashboards

## 🚀 Deployment

### Production Deployment
1. **Build the application:**
```bash
npm run build
```

2. **Deploy to your preferred platform:**
- **Vercel**: `vercel deploy`
- **Netlify**: Connect GitHub repo
- **Firebase Hosting**: `firebase deploy`

3. **Configure production environment variables**

4. **Set up monitoring and analytics**

## 🛣️ Roadmap

### Phase 1: MVP ✅
- [x] Basic AI itinerary generation
- [x] Firebase authentication
- [x] Mantine UI implementation
- [x] RAG pipeline setup

### Phase 2: Enhanced Features 🚧
- [ ] Real-time collaboration
- [ ] Mobile app (React Native)
- [ ] Advanced booking integration
- [ ] Multi-language support

### Phase 3: Advanced AI 🔮
- [ ] Image-based destination recognition
- [ ] Voice-powered planning
- [ ] Predictive travel recommendations
- [ ] Social travel matching

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenAI** for GPT-4 and embeddings
- **Pinecone** for vector database
- **Amadeus** for travel APIs
- **Google** for Places and Maps APIs
- **Mantine** for beautiful UI components
- **Firebase** for backend services

---

**Built with ❤️ for travelers who want intelligent, personalized trip planning.**