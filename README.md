# 🌱 AgroSight - Satellite-Based Agricultural Monitoring

A comprehensive agricultural monitoring platform that uses satellite data to provide real-time insights into field health, crop conditions, and farming recommendations.

## 🚀 Features

### Frontend (Next.js)
- **Modern UI**: Beautiful, responsive design with shadcn/ui components
- **Real-time Monitoring**: Live field health tracking and alerts
- **Interactive Maps**: Satellite imagery visualization
- **Dashboard**: Comprehensive farm and field management
- **Reports**: Automated agricultural reports and analytics

### Backend (Node.js/Express)
- **Satellite Data Integration**: Real-time processing of Sentinel-2 and NASA Earth data
- **NDVI Analysis**: Vegetation health calculations and monitoring
- **Weather Integration**: Current weather and forecast data
- **Alert System**: Automated field health alerts and notifications
- **Report Generation**: Weekly, monthly, and custom agricultural reports
- **Real-time Updates**: Socket.IO for live data streaming

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 with React 19 (App Router)
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: shadcn/ui component library
- **Icons**: Lucide React
- **Package Manager**: pnpm

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Authentication**: JWT
- **Real-time**: Socket.IO
- **Satellite APIs**: Sentinel Hub, NASA Earth API
- **Weather API**: OpenWeatherMap

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 12+
- Redis 6+
- pnpm (recommended) or npm

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd agrosight-landing
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Run the setup script
./setup.sh

# Or manually:
pnpm install
cp env.example .env
# Edit .env with your configuration
pnpm generate
```

### 3. Frontend Setup

```bash
# Navigate back to root and install frontend dependencies
cd ..
pnpm install
```

### 4. Environment Configuration

#### Backend (.env)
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

# Satellite Data APIs (Optional)
SENTINEL_API_KEY="your-sentinel-hub-api-key"
NASA_API_KEY="your-nasa-api-key"
WEATHER_API_KEY="your-openweathermap-api-key"
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 5. Database Setup

```bash
cd backend
pnpm migrate
```

### 6. Start Development Servers

```bash
# Terminal 1: Start backend
cd backend
pnpm dev

# Terminal 2: Start frontend
cd ..
pnpm dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Health Check: http://localhost:3001/health

## 📁 Project Structure

```
agrosight-landing/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── hero-section.tsx  # Landing page sections
│   ├── live-map-demo.tsx # Interactive map
│   └── ...               # Other components
├── lib/                  # Utilities
│   ├── api.ts           # API service functions
│   └── utils.ts         # Helper functions
├── backend/             # Backend API
│   ├── src/
│   │   ├── config/      # Database, Redis config
│   │   ├── middleware/  # Auth, error handling
│   │   ├── routes/      # API endpoints
│   │   ├── services/    # Business logic
│   │   └── utils/       # Utilities
│   ├── prisma/          # Database schema
│   └── package.json     # Backend dependencies
├── package.json         # Frontend dependencies
└── README.md           # This file
```

## 🔧 Development

### Available Scripts

#### Frontend
```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
```

#### Backend
```bash
cd backend
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm migrate      # Run database migrations
pnpm generate     # Generate Prisma client
pnpm test         # Run tests
pnpm lint         # Run ESLint
```

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get user profile

#### Farms
- `GET /api/farms` - Get all farms
- `POST /api/farms` - Create farm
- `GET /api/farms/:id` - Get farm details
- `PUT /api/farms/:id` - Update farm
- `DELETE /api/farms/:id` - Delete farm

#### Fields
- `GET /api/fields` - Get all fields
- `POST /api/fields` - Create field
- `GET /api/fields/:id` - Get field details
- `POST /api/fields/:id/analyze` - Analyze field health

#### Satellite Data
- `GET /api/satellite/field/:id/data` - Get field satellite data
- `POST /api/satellite/field/:id/process` - Process satellite data
- `GET /api/satellite/coverage` - Get coverage information

#### Alerts
- `GET /api/alerts` - Get all alerts
- `PUT /api/alerts/:id/read` - Mark alert as read
- `GET /api/alerts/unread` - Get unread count

#### Weather
- `GET /api/weather/current` - Get current weather
- `GET /api/weather/forecast` - Get weather forecast

#### Reports
- `GET /api/reports` - Get all reports
- `POST /api/reports/generate` - Generate report
- `GET /api/reports/:id` - Get report details

## 🌐 API Integration

The frontend connects to the backend through the API service functions in `lib/api.ts`. Key integrations include:

### Satellite Data Processing
- Real-time NDVI calculations
- Field health analysis
- Historical data tracking
- Automated alert generation

### Weather Integration
- Current weather conditions
- 5-day forecasts
- Weather-based recommendations

### Report Generation
- Weekly farm summaries
- Monthly trend analysis
- Custom date range reports
- Export capabilities

## 🔒 Security Features

- JWT-based authentication
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration
- Helmet.js security headers
- SQL injection protection via Prisma

## 📊 Monitoring & Logging

### Backend Logging
- Winston logger configuration
- Error tracking and monitoring
- Request/response logging
- Performance metrics

### Health Checks
- API health endpoint: `GET /health`
- Database connectivity checks
- Redis connectivity monitoring

## 🚀 Deployment

### Backend Deployment

1. **Environment Setup**
   ```bash
   # Set production environment variables
   NODE_ENV=production
   DATABASE_URL=your_production_db_url
   REDIS_URL=your_production_redis_url
   ```

2. **Database Migration**
   ```bash
   pnpm migrate
   ```

3. **Build and Start**
   ```bash
   pnpm build
   pnpm start
   ```

### Frontend Deployment

1. **Build for Production**
   ```bash
   pnpm build
   ```

2. **Deploy to Vercel/Netlify**
   - Connect your repository
   - Set environment variables
   - Deploy automatically

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the API documentation in `backend/README.md`
- Review the logs for debugging information

## 🔮 Future Enhancements

- Machine learning models for crop disease detection
- Advanced analytics and predictive modeling
- Mobile app support
- Integration with IoT sensors
- Advanced reporting and visualization
- Multi-language support
- Integration with farm management systems

## 📚 Additional Resources

- [Backend API Documentation](backend/README.md)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)

---

**AgroSight** - Revolutionizing agriculture through satellite technology and data-driven insights. # agrosight
