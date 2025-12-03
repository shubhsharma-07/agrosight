# AgroSight Backend API

A comprehensive backend API for satellite-based agricultural monitoring and field management.

## 🚀 Features

- **Satellite Data Integration**: Real-time satellite imagery processing with NDVI calculations
- **Field Management**: Complete CRUD operations for farms and fields
- **Health Monitoring**: Automated field health analysis and alerting
- **Weather Integration**: Current weather and forecast data
- **Report Generation**: Automated weekly, monthly, and custom reports
- **Real-time Alerts**: Socket.IO integration for live notifications
- **Authentication**: JWT-based user authentication and authorization
- **Caching**: Redis-based caching for improved performance
- **Rate Limiting**: API rate limiting for security

## 🛠️ Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Authentication**: JWT
- **Real-time**: Socket.IO
- **Satellite APIs**: Sentinel Hub, NASA Earth API
- **Weather API**: OpenWeatherMap
- **Logging**: Winston
- **Validation**: Zod

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- Redis 6+
- pnpm (recommended) or npm

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd backend
pnpm install
```

### 2. Environment Setup

Copy the environment template and configure your variables:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/agrosight_db"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"

# Server
PORT=3001
NODE_ENV="development"

# Satellite Data APIs
SENTINEL_API_KEY="your-sentinel-hub-api-key"
NASA_API_KEY="your-nasa-api-key"
WEATHER_API_KEY="your-openweathermap-api-key"

# External Services
SENTINEL_HUB_URL="https://services.sentinel-hub.com"
NASA_EARTH_URL="https://api.nasa.gov/planetary/earth/assets"
WEATHER_API_URL="https://api.openweathermap.org/data/2.5"
```

### 3. Database Setup

```bash
# Generate Prisma client
pnpm generate

# Run database migrations
pnpm migrate
```

### 4. Start Development Server

```bash
pnpm dev
```

The API will be available at `http://localhost:3001`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "FARMER"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Farm Management

#### Get All Farms
```http
GET /api/farms
Authorization: Bearer <token>
```

#### Create Farm
```http
POST /api/farms
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Main Farm",
  "location": {"lat": 40.7128, "lng": -74.0060},
  "area": 150.5,
  "cropType": "Corn"
}
```

### Field Management

#### Get All Fields
```http
GET /api/fields
Authorization: Bearer <token>
```

#### Create Field
```http
POST /api/fields
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "North Field",
  "farmId": "farm-id",
  "coordinates": [
    {"lat": 40.7128, "lng": -74.0060},
    {"lat": 40.7128, "lng": -74.0050},
    {"lat": 40.7118, "lng": -74.0050},
    {"lat": 40.7118, "lng": -74.0060}
  ],
  "area": 25.5,
  "cropType": "Corn"
}
```

#### Analyze Field Health
```http
POST /api/fields/:id/analyze
Authorization: Bearer <token>
```

### Satellite Data

#### Get Field Satellite Data
```http
GET /api/satellite/field/:fieldId/data?days=30
Authorization: Bearer <token>
```

#### Process Satellite Data
```http
POST /api/satellite/field/:fieldId/process
Authorization: Bearer <token>
Content-Type: application/json

{
  "coordinates": [
    {"lat": 40.7128, "lng": -74.0060},
    {"lat": 40.7128, "lng": -74.0050}
  ]
}
```

#### Get Coverage Information
```http
GET /api/satellite/coverage?lat=40.7128&lng=-74.0060
```

### Alerts

#### Get All Alerts
```http
GET /api/alerts?page=1&limit=20&isRead=false
Authorization: Bearer <token>
```

#### Mark Alert as Read
```http
PUT /api/alerts/:id/read
Authorization: Bearer <token>
```

### Weather Data

#### Get Current Weather
```http
GET /api/weather/current?lat=40.7128&lng=-74.0060
```

#### Get Weather Forecast
```http
GET /api/weather/forecast?lat=40.7128&lng=-74.0060&days=5
```

### Reports

#### Generate Report
```http
POST /api/reports/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "farmId": "farm-id",
  "type": "weekly",
  "startDate": "2024-01-01",
  "endDate": "2024-01-07",
  "title": "Weekly Farm Report"
}
```

#### Get All Reports
```http
GET /api/reports?type=weekly&page=1&limit=20
Authorization: Bearer <token>
```

## 🔧 Development

### Project Structure

```
src/
├── config/          # Configuration files
│   ├── database.ts  # Prisma client setup
│   └── redis.ts     # Redis configuration
├── middleware/      # Express middleware
│   ├── auth.ts      # Authentication middleware
│   ├── errorHandler.ts # Error handling
│   └── rateLimiter.ts  # Rate limiting
├── routes/          # API routes
│   ├── auth.ts      # Authentication routes
│   ├── farms.ts     # Farm management
│   ├── fields.ts    # Field management
│   ├── satellite.ts # Satellite data
│   ├── alerts.ts    # Alert management
│   ├── weather.ts   # Weather data
│   └── reports.ts   # Report generation
├── services/        # Business logic
│   └── satelliteService.ts # Satellite data processing
├── utils/           # Utility functions
│   └── logger.ts    # Winston logger
└── index.ts         # Main application entry
```

### Available Scripts

```bash
# Development
pnpm dev              # Start development server with hot reload
pnpm build            # Build for production
pnpm start            # Start production server

# Database
pnpm migrate          # Run database migrations
pnpm generate         # Generate Prisma client

# Testing
pnpm test             # Run tests
pnpm lint             # Run ESLint
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `REDIS_URL` | Redis connection string | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | Yes |
| `SENTINEL_API_KEY` | Sentinel Hub API key | No |
| `NASA_API_KEY` | NASA Earth API key | No |
| `WEATHER_API_KEY` | OpenWeatherMap API key | No |

## 🚀 Deployment

### Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
```

### Environment Setup

1. Set up PostgreSQL database
2. Set up Redis instance
3. Configure environment variables
4. Run database migrations
5. Start the application

## 📊 Monitoring

The application includes comprehensive logging with Winston:

- **Error logs**: `logs/error.log`
- **Combined logs**: `logs/combined.log`
- **Console output**: Development mode only

### Health Check

```http
GET /health
```

Returns application status and uptime information.

## 🔒 Security

- JWT-based authentication
- Rate limiting on all endpoints
- Input validation with Zod
- SQL injection protection via Prisma
- CORS configuration
- Helmet.js security headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the API documentation
- Review the logs for debugging information

## 🔮 Future Enhancements

- Machine learning models for crop disease detection
- Advanced analytics and predictive modeling
- Mobile app support
- Integration with IoT sensors
- Advanced reporting and visualization
- Multi-language support 