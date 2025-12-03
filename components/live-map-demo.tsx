"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { AlertTriangle, RefreshCw, Satellite } from "lucide-react"
import { apiService, Field, Alert, SatelliteData } from "@/lib/api"
import { toast } from "sonner"

export function LiveMapDemo() {
  const [selectedField, setSelectedField] = useState<number | null>(null)
  const [fields, setFields] = useState<Field[]>([])
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [satelliteData, setSatelliteData] = useState<SatelliteData | null>(null)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  // Load initial data
  useEffect(() => {
    loadFields()
    loadAlerts()
  }, [])

  // Load field details when selected
  useEffect(() => {
    if (selectedField) {
      loadFieldData(selectedField)
    }
  }, [selectedField])

  const loadFields = async () => {
    try {
      setLoading(true)
      const fieldsData = await apiService.getFields()
      setFields(fieldsData)
    } catch (error) {
      console.error('Failed to load fields:', error)
      toast.error('Failed to load field data')
      // Fallback to mock data if API fails
      setFields([
        { id: 1, name: "North Field", health: "healthy", ndvi: 0.85, area: 45, lastScan: "2 hours ago", coordinates: { lat: 40.7128, lng: -74.0060 } },
        { id: 2, name: "South Field", health: "warning", ndvi: 0.65, area: 28, lastScan: "1 hour ago", coordinates: { lat: 40.7000, lng: -74.0100 } },
        { id: 3, name: "East Field", health: "critical", ndvi: 0.45, area: 15, lastScan: "30 minutes ago", coordinates: { lat: 40.7200, lng: -74.0000 } },
        { id: 4, name: "West Field", health: "healthy", ndvi: 0.82, area: 32, lastScan: "3 hours ago", coordinates: { lat: 40.7100, lng: -74.0150 } },
      ])
    } finally {
      setLoading(false)
    }
  }

  const loadAlerts = async () => {
    try {
      const alertsData = await apiService.getAlerts()
      setAlerts(alertsData.slice(0, 5)) // Show latest 5 alerts
    } catch (error) {
      console.error('Failed to load alerts:', error)
      // Fallback to mock alerts
      setAlerts([
        { id: 1, fieldId: 2, fieldName: "South Field", type: "Disease detected", severity: "medium", timestamp: "2 minutes ago", description: "Early signs of fungal infection detected" },
        { id: 2, fieldId: 3, fieldName: "East Field", type: "Stress pattern", severity: "high", timestamp: "15 minutes ago", description: "Severe water stress detected" },
        { id: 3, fieldId: 1, fieldName: "North Field", type: "Irrigation needed", severity: "low", timestamp: "1 hour ago", description: "Soil moisture below optimal levels" },
      ])
    }
  }

  const loadFieldData = async (fieldId: number) => {
    try {
      setRefreshing(true)
      const data = await apiService.getSatelliteData(fieldId)
      setSatelliteData(data)
    } catch (error) {
      console.error('Failed to load satellite data:', error)
      toast.error('Failed to load satellite data')
      // Fallback mock data
      const field = fields.find(f => f.id === fieldId)
      if (field) {
        setSatelliteData({
          fieldId,
          ndvi: field.ndvi,
          timestamp: field.lastScan,
          analysis: {
            healthScore: field.health === 'healthy' ? 85 : field.health === 'warning' ? 65 : 45,
            stressIndicators: field.health === 'critical' ? ['Water stress', 'Nutrient deficiency'] : field.health === 'warning' ? ['Mild stress'] : [],
            recommendations: field.health === 'critical' ? ['Increase irrigation', 'Apply fertilizer'] : field.health === 'warning' ? ['Monitor closely'] : ['Continue current practices']
          }
        })
      }
    } finally {
      setRefreshing(false)
    }
  }

  const handleAnalyzeField = async (fieldId: number) => {
    try {
      setRefreshing(true)
      toast.info('Analyzing field with latest satellite data...')
      const analysis = await apiService.analyzeField(fieldId)
      setSatelliteData(analysis)
      toast.success('Field analysis completed!')
    } catch (error) {
      console.error('Failed to analyze field:', error)
      toast.error('Failed to analyze field')
    } finally {
      setRefreshing(false)
    }
  }

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy': return 'bg-green-500'
      case 'warning': return 'bg-yellow-500'
      case 'critical': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getHealthText = (health: string) => {
    switch (health) {
      case 'healthy': return 'Healthy'
      case 'warning': return 'Needs Attention'
      case 'critical': return 'Critical Issue'
      default: return 'Unknown'
    }
  }

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-4">Live Map Demo</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            See AgroSight in action with real-time field monitoring and satellite data analysis
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="p-6 rounded-xl shadow-lg">
              <div className="relative bg-gradient-to-br from-green-100 to-yellow-100 rounded-lg h-96 overflow-hidden">
                {/* Simulated satellite map background */}
                <div className="absolute inset-0 opacity-30">
                  <div className="grid grid-cols-8 grid-rows-6 h-full">
                    {Array.from({ length: 48 }).map((_, i) => (
                      <div
                        key={i}
                        className={`border border-green-200 ${Math.random() > 0.7 ? "bg-green-300" : "bg-green-100"}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Field markers */}
                {fields.map((field) => (
                  <div
                    key={field.id}
                    className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 ${
                      selectedField === field.id ? "scale-110" : "hover:scale-105"
                    } transition-transform`}
                    style={{ 
                      left: `${20 + (field.id - 1) * 20}%`, 
                      top: `${30 + (field.id % 2) * 30}%` 
                    }}
                    onClick={() => setSelectedField(field.id)}
                  >
                    <div
                      className={`rounded-full border-4 border-white shadow-lg ${
                        field.area > 40 ? "w-12 h-12" : field.area > 25 ? "w-10 h-10" : "w-8 h-8"
                      } ${getHealthColor(field.health)}`}
                    />
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded shadow text-xs font-medium whitespace-nowrap">
                      {field.name}
                    </div>
                  </div>
                ))}

                {/* Legend */}
                <div className="absolute bottom-4 left-4 bg-white rounded-lg p-3 shadow-lg">
                  <div className="text-xs font-medium mb-2">Field Health</div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span>Healthy</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span>Warning</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span>Critical</span>
                    </div>
                  </div>
                </div>

                {/* Loading overlay */}
                {loading && (
                  <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                    <div className="flex items-center gap-2">
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      <span>Loading field data...</span>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6 rounded-xl shadow-lg">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                Live Alerts
              </h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {alerts.length === 0 ? (
                  <p className="text-gray-500 text-sm">Monitoring for alerts...</p>
                ) : (
                  alerts.map((alert) => (
                    <div key={alert.id} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <div className="font-medium text-sm">{alert.fieldName}</div>
                      <div className="text-xs text-gray-600">{alert.type}</div>
                      <div className="text-xs text-gray-500 mt-1">{alert.timestamp}</div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-6 rounded-xl shadow-lg">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Satellite className="h-5 w-5 text-blue-500" />
                Field Analysis
              </h3>
              {selectedField ? (
                <div className="space-y-3">
                  {(() => {
                    const field = fields.find((f) => f.id === selectedField)
                    return field ? (
                      <>
                        <div>
                          <div className="font-medium">{field.name}</div>
                          <div className={`text-sm ${
                            field.health === "healthy"
                              ? "text-green-600"
                              : field.health === "warning"
                                ? "text-yellow-600"
                                : "text-red-600"
                          }`}>
                            {getHealthText(field.health)}
                          </div>
                        </div>
                        
                        {satelliteData && (
                          <div className="space-y-2 text-xs text-gray-600">
                            <div>Last scan: {satelliteData.timestamp}</div>
                            <div>NDVI: {satelliteData.ndvi.toFixed(2)}</div>
                            <div>Health Score: {satelliteData.analysis.healthScore}%</div>
                            <div>Area: {field.area} acres</div>
                            
                            {satelliteData.analysis.stressIndicators.length > 0 && (
                              <div className="mt-2">
                                <div className="font-medium text-red-600">Stress Indicators:</div>
                                <ul className="list-disc list-inside">
                                  {satelliteData.analysis.stressIndicators.map((indicator, i) => (
                                    <li key={i}>{indicator}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {satelliteData.analysis.recommendations.length > 0 && (
                              <div className="mt-2">
                                <div className="font-medium text-green-600">Recommendations:</div>
                                <ul className="list-disc list-inside">
                                  {satelliteData.analysis.recommendations.map((rec, i) => (
                                    <li key={i}>{rec}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                        
                        <div className="flex gap-2 mt-3">
                          <Button 
                            size="sm" 
                            className="flex-1"
                            onClick={() => handleAnalyzeField(field.id)}
                            disabled={refreshing}
                          >
                            {refreshing ? (
                              <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                              "Analyze Now"
                            )}
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1">
                            Full Report
                          </Button>
                        </div>
                      </>
                    ) : null
                  })()}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Click on a field to view analysis</p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
