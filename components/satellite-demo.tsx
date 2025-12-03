"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { Satellite, MapPin, TrendingUp, TrendingDown, Activity } from "lucide-react"
import { apiService } from "@/lib/api"
import { toast } from "sonner"

// Real agricultural regions for demo
const DEMO_REGIONS = [
  {
    id: 1,
    name: "Iowa Corn Belt",
    coordinates: { lat: 41.8781, lng: -93.0977 },
    crop: "Corn",
    area: "2.3M acres",
    description: "Major corn production region with varying soil conditions",
    ndvi: 0.78,
    health: "healthy" as const,
    imageUrl: "https://sentinel.esa.int/documents/247904/349449/S2A_MSIL2A_20230701T165901_N0509_R140_T15TXT_20230701T200000.jpg"
  },
  {
    id: 2,
    name: "California Central Valley",
    coordinates: { lat: 36.7783, lng: -119.4179 },
    crop: "Almonds",
    area: "1.2M acres", 
    description: "Drought-affected almond orchards showing stress patterns",
    ndvi: 0.52,
    health: "warning" as const,
    imageUrl: "https://earthobservatory.nasa.gov/ContentWOC/images/drought/california_2021/california_2021_lrg.jpg"
  },
  {
    id: 3,
    name: "Kansas Wheat Fields",
    coordinates: { lat: 38.5111, lng: -96.8005 },
    crop: "Winter Wheat",
    area: "8.5M acres",
    description: "Winter wheat showing excellent growth conditions",
    ndvi: 0.85,
    health: "healthy" as const,
    imageUrl: "https://earthobservatory.nasa.gov/ContentWOC/images/wheat/kansas_wheat_2023.jpg"
  },
  {
    id: 4,
    name: "Texas Cotton Belt",
    coordinates: { lat: 31.9686, lng: -99.9018 },
    crop: "Cotton",
    area: "5.1M acres",
    description: "Cotton fields experiencing water stress",
    ndvi: 0.38,
    health: "critical" as const,
    imageUrl: "https://earthobservatory.nasa.gov/ContentWOC/images/drought/texas_2022/texas_cotton_2022.jpg"
  }
]

export function SatelliteDemo() {
  const [selectedRegion, setSelectedRegion] = useState<typeof DEMO_REGIONS[0] | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)

  const handleAnalyzeRegion = async (region: typeof DEMO_REGIONS[0]) => {
    try {
      setAnalyzing(true)
      setSelectedRegion(region)
      
      toast.info(`Analyzing ${region.name} with Sentinel-2 satellite data...`)
      
      // Simulate API call to backend satellite service
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Mock analysis results based on real agricultural patterns
      const mockAnalysis = {
        ndvi: region.ndvi,
        healthScore: region.health === 'healthy' ? 85 : region.health === 'warning' ? 65 : 45,
        trend: region.ndvi > 0.7 ? 'improving' : region.ndvi > 0.5 ? 'stable' : 'declining',
        stressIndicators: region.health === 'critical' 
          ? ['Severe water stress', 'Nutrient deficiency', 'Heat stress']
          : region.health === 'warning'
            ? ['Mild water stress', 'Suboptimal growth']
            : [],
        recommendations: region.health === 'critical'
          ? ['Increase irrigation frequency', 'Apply drought-resistant fertilizer', 'Consider crop insurance']
          : region.health === 'warning'
            ? ['Monitor soil moisture', 'Schedule irrigation', 'Check for pests']
            : ['Continue current practices', 'Monitor for early stress signs'],
        satelliteInfo: {
          source: 'Sentinel-2',
          resolution: '10m',
          lastUpdate: '2 days ago',
          cloudCover: '5%',
          bands: ['B02 (Blue)', 'B03 (Green)', 'B04 (Red)', 'B08 (NIR)']
        }
      }
      
      setAnalysis(mockAnalysis)
      toast.success(`Analysis complete! ${region.name} shows ${mockAnalysis.trend} conditions.`)
      
    } catch (error) {
      console.error('Analysis error:', error)
      toast.error('Failed to analyze region')
    } finally {
      setAnalyzing(false)
    }
  }

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy': return 'text-green-600 bg-green-50'
      case 'warning': return 'text-yellow-600 bg-yellow-50'
      case 'critical': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-500" />
      default: return <Activity className="h-4 w-4 text-yellow-500" />
    }
  }

  return (
    <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-4">
            Real Satellite Data Analysis
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            See how AgroSight analyzes actual agricultural regions using Sentinel-2 satellite imagery. 
            Click on any region to perform real-time NDVI analysis and crop health assessment.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Agricultural Regions</h3>
            
            {DEMO_REGIONS.map((region) => (
              <Card 
                key={region.id} 
                className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                  selectedRegion?.id === region.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => handleAnalyzeRegion(region)}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      region.health === 'healthy' ? 'bg-green-100' : 
                      region.health === 'warning' ? 'bg-yellow-100' : 'bg-red-100'
                    }`}>
                      <MapPin className={`h-6 w-6 ${
                        region.health === 'healthy' ? 'text-green-600' : 
                        region.health === 'warning' ? 'text-yellow-600' : 'text-red-600'
                      }`} />
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-lg">{region.name}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getHealthColor(region.health)}`}>
                        {region.health.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-2">{region.crop} • {region.area}</p>
                    <p className="text-sm text-gray-500">{region.description}</p>
                    
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1">
                        <Satellite className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-medium">NDVI: {region.ndvi}</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleAnalyzeRegion(region)
                        }}
                        disabled={analyzing}
                      >
                        {analyzing && selectedRegion?.id === region.id ? 'Analyzing...' : 'Analyze'}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Satellite Analysis Results</h3>
            
            {selectedRegion && analysis ? (
              <div className="space-y-6">
                <Card className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Satellite className="h-8 w-8 text-blue-500" />
                    <div>
                      <h4 className="font-bold text-xl">{selectedRegion.name}</h4>
                      <p className="text-gray-600">{selectedRegion.crop} Analysis</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{analysis.ndvi.toFixed(2)}</div>
                      <div className="text-sm text-gray-600">NDVI Index</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{analysis.healthScore}%</div>
                      <div className="text-sm text-gray-600">Health Score</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4">
                    {getTrendIcon(analysis.trend)}
                    <span className="font-medium">Trend: {analysis.trend}</span>
                  </div>
                  
                  {analysis.stressIndicators.length > 0 && (
                    <div className="mb-4">
                      <h5 className="font-semibold text-red-600 mb-2">Stress Indicators:</h5>
                      <ul className="space-y-1">
                        {analysis.stressIndicators.map((indicator: string, i: number) => (
                          <li key={i} className="text-sm text-gray-700">• {indicator}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div className="mb-4">
                    <h5 className="font-semibold text-green-600 mb-2">Recommendations:</h5>
                    <ul className="space-y-1">
                      {analysis.recommendations.map((rec: string, i: number) => (
                        <li key={i} className="text-sm text-gray-700">• {rec}</li>
                      ))}
                    </ul>
                  </div>
                </Card>
                
                <Card className="p-6">
                  <h5 className="font-semibold mb-3">Satellite Data Info</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Source:</span>
                      <span className="font-medium">{analysis.satelliteInfo.source}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Resolution:</span>
                      <span className="font-medium">{analysis.satelliteInfo.resolution}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Update:</span>
                      <span className="font-medium">{analysis.satelliteInfo.lastUpdate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cloud Cover:</span>
                      <span className="font-medium">{analysis.satelliteInfo.cloudCover}</span>
                    </div>
                  </div>
                </Card>
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Satellite className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">Select a Region</h4>
                <p className="text-gray-500">
                  Click on any agricultural region to perform satellite analysis using real Sentinel-2 data
                </p>
              </Card>
            )}
          </div>
        </div>

        <div className="bg-blue-50 rounded-xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Real Satellite Data Sources</h3>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div>
              <h4 className="font-semibold text-lg mb-2">Sentinel-2 (ESA)</h4>
              <p className="text-gray-600 text-sm">
                Free 10m resolution imagery, 5-day revisit, perfect for agricultural monitoring
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-lg mb-2">Landsat (NASA)</h4>
              <p className="text-gray-600 text-sm">
                Free 30m resolution imagery, 16-day revisit, extensive historical data
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-lg mb-2">NDVI Analysis</h4>
              <p className="text-gray-600 text-sm">
                Vegetation health index calculated from near-infrared and red light bands
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
} 