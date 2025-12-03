import { Card } from "@/components/ui/card"
import { Clock, DollarSign, Zap, Download } from "lucide-react"

export function KeyBenefits() {
  const benefits = [
    {
      icon: Clock,
      title: "+5 Days Advance Notice",
      description: "Act before symptoms show",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: DollarSign,
      title: "Zero Hardware Cost",
      description: "Uses free open-data satellites",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: Zap,
      title: "10-Min Setup",
      description: "No agronomy degree required",
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      icon: Download,
      title: "Open Standards",
      description: "Exports GeoJSON & CSV",
      color: "bg-purple-100 text-purple-600",
    },
  ]

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-4">Key Benefits</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to stay ahead of crop health issues
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, index) => (
            <Card
              key={index}
              className="p-6 text-center border-0 shadow-lg rounded-xl hover:shadow-xl transition-shadow bg-white"
            >
              <div className="mb-4 flex justify-center">
                <div className={`p-3 rounded-xl ${benefit.color}`}>
                  <benefit.icon className="h-6 w-6" />
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2">{benefit.title}</h3>

              <p className="text-gray-600 text-sm">{benefit.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
