# Travel Itinerary Backend API

A secure Node.js/Express backend for the Travel Itinerary System that handles all API key operations and provides AI-powered travel planning services.

## 🚀 Features

- **Secure API Key Management** - All sensitive keys stored server-side
- **AI-Powered Itinerary Generation** - OpenAI GPT-4 integration
- **RAG (Retrieval-Augmented Generation)** - Pinecone vector database
- **Real Travel APIs** - Amadeus, Google Places, OpenWeatherMap
- **Rate Limiting & Security** - Helmet, CORS, input validation
- **Error Handling** - Comprehensive error responses with fallbacks

## 📦 Installation

```bash
cd backend
npm install
```

## 🔧 Environment Setup

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Fill in your API keys in `.env`:
```env
# Server Configuration
PORT=3001
NODE_ENV=development

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Pinecone Configuration
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_ENVIRONMENT=your_pinecone_environment_here
PINECONE_INDEX_NAME=travel-knowledge

# Travel APIs
AMADEUS_API_KEY=your_amadeus_api_key_here
AMADEUS_API_SECRET=your_amadeus_secret_here
GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
OPENWEATHER_API_KEY=your_openweather_api_key_here

# Security
CORS_ORIGIN=http://localhost:5173
```

## 🏃‍♂️ Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

The server will run on `http://localhost:3001`

## 📚 API Endpoints

### AI Services
- `POST /api/ai/generate-itinerary` - Generate AI-powered itineraries
- `POST /api/ai/recommendations` - Get personalized recommendations

### Travel Services
- `POST /api/travel/flights/search` - Search flights via Amadeus
- `POST /api/travel/hotels/search` - Search hotels via Amadeus
- `POST /api/travel/places/search` - Search places via Google Places
- `POST /api/travel/weather/forecast` - Get weather forecasts

### RAG Services
- `POST /api/rag/context` - Retrieve contextual information
- `POST /api/rag/ingest` - Ingest travel content

### Health Check
- `GET /health` - Server health status

## 🔒 Security Features

- **Rate Limiting** - 100 requests per 15 minutes per IP
- **CORS Protection** - Configured for frontend origin
- **Input Validation** - All endpoints validate input data
- **Helmet Security** - Security headers for production
- **Error Handling** - Safe error responses without exposing internals

## 🛠️ API Key Setup Guide

### Required API Keys:

1. **OpenAI API Key**
   - Visit [OpenAI Platform](https://platform.openai.com/)
   - Create account and generate API key
   - Add billing information for usage

2. **Pinecone API Key**
   - Sign up at [Pinecone](https://www.pinecone.io/)
   - Create a new index:
     - Name: `travel-knowledge`
     - Dimensions: 1536
     - Metric: cosine

3. **Amadeus Travel API**
   - Register at [Amadeus for Developers](https://developers.amadeus.com/)
   - Create a new app to get API key and secret
   - Start with test environment

4. **Google Places API Key**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Enable Places API
   - Create credentials (API key)
   - Restrict key to Places API

5. **OpenWeatherMap API Key**
   - Sign up at [OpenWeatherMap](https://openweathermap.org/api)
   - Get free API key (1000 calls/day)

## 📊 Monitoring & Logging

The server includes comprehensive logging:
- Request/response logging
- Error tracking
- API usage monitoring
- Health check endpoint

## 🚀 Deployment

### Environment Variables for Production:
```env
NODE_ENV=production
PORT=3001
CORS_ORIGIN=https://your-frontend-domain.com
```

### Recommended Deployment Platforms:
- **Railway** - Easy Node.js deployment
- **Render** - Free tier available
- **Heroku** - Classic PaaS option
- **DigitalOcean App Platform** - Scalable option

## 🔄 Frontend Integration

The frontend automatically connects to the backend via the `apiService`. Make sure to set:

```env
# In frontend .env
VITE_API_BASE_URL=http://localhost:3001/api
```

For production, update to your deployed backend URL.

## 📈 Cost Optimization

- **Caching** - Amadeus tokens are cached to reduce API calls
- **Fallbacks** - Mock data when APIs are unavailable
- **Rate Limiting** - Prevents API abuse
- **Error Handling** - Graceful degradation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new endpoints
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.