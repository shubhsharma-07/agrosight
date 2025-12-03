import { Button } from "@/components/ui/button"
import { Play, Satellite } from "lucide-react"
import Image from "next/image"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-green-50 to-white py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="flex items-center gap-2 text-green-600">
              <Satellite className="h-5 w-5" />
              <span className="text-sm font-medium">AI-Powered Crop Monitoring</span>
            </div>

            <h1 className="text-4xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
              Spot crop disease <span className="text-green-600">days before</span> it strikes.
            </h1>

            <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
              AgroSight turns free Sentinel-2 imagery into instant health alerts for every field you farm—no sensors, no
              drones.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl text-lg font-semibold"
              >
                Start Free Beta
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-gray-300 px-8 py-4 rounded-xl text-lg font-semibold flex items-center gap-2 bg-transparent"
              >
                <Play className="h-5 w-5" />
                Watch 60-sec Demo
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="/placeholder.svg?height=400&width=600"
                alt="Satellite view of agricultural fields with NDVI overlay"
                width={600}
                height={400}
                className="w-full h-auto"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-yellow-500/20 mix-blend-overlay"></div>
            </div>
            <div className="absolute -bottom-4 -right-4 bg-white rounded-xl shadow-lg p-4 border">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium">Live Monitoring Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
