import { Card } from "@/components/ui/card"
import { MapPin, Satellite, Bell } from "lucide-react"

export function HowItWorks() {
  const steps = [
    {
      icon: MapPin,
      title: "Connect your fields",
      description: "Draw or upload shapefiles for any plot.",
      step: "01",
    },
    {
      icon: Satellite,
      title: "Daily satellite scan",
      description: "Serverless pipeline crunches NDVI vs. 5-year baseline.",
      step: "02",
    },
    {
      icon: Bell,
      title: "Actionable alerts",
      description: "GeoJSON polygons emailed or pushed to your phone.",
      step: "03",
    },
  ]

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-4">How It Works</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Three simple steps to transform satellite data into actionable crop insights
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <Card
              key={index}
              className="relative p-8 text-center border-0 shadow-lg rounded-xl hover:shadow-xl transition-shadow"
            >
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <div className="bg-green-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                  {step.step}
                </div>
              </div>

              <div className="mb-6 flex justify-center">
                <div className="bg-green-100 p-4 rounded-xl">
                  <step.icon className="h-8 w-8 text-green-600" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>

              <p className="text-gray-600 leading-relaxed">{step.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
