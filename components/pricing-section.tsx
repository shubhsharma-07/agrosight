"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import { useState } from "react"
import { apiService } from "@/lib/api"
import { toast } from "sonner"

export function PricingSection() {
  const [loading, setLoading] = useState<string | null>(null)

  const plans = [
    {
      id: "free",
      name: "Free Beta",
      price: "Free",
      description: "Perfect for getting started",
      features: [
        "Up to 1 county coverage",
        "Email alerts",
        "Basic NDVI monitoring",
        "Weekly reports",
        "Community support",
      ],
      cta: "Start Free Beta",
      popular: false,
    },
    {
      id: "pro",
      name: "Pro",
      price: "$29",
      period: "/month",
      description: "For serious farmers",
      features: [
        "Unlimited AOIs",
        "SMS & email alerts",
        "API access",
        "Daily reports",
        "Priority support",
        "Custom thresholds",
        "Historical data",
      ],
      cta: "Start Pro Trial",
      popular: true,
    },
  ]

  const handleSignup = async (planId: string) => {
    try {
      setLoading(planId)
      
      // In a real app, you'd collect email from a form
      // For demo purposes, using a placeholder email
      const email = `demo-${planId}@agrosight.com`
      
      let result
      if (planId === "free") {
        result = await apiService.startFreeTrial(email)
      } else {
        result = await apiService.startProTrial(email)
      }
      
      if (result.success) {
        toast.success(`Successfully started ${planId === "free" ? "free beta" : "pro trial"}!`)
        // In a real app, you'd redirect to onboarding or dashboard
      } else {
        toast.error(result.message || "Failed to start trial")
      }
    } catch (error) {
      console.error('Signup error:', error)
      toast.error("Failed to start trial. Please try again.")
    } finally {
      setLoading(null)
    }
  }

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-4">Simple, Transparent Pricing</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Choose the plan that fits your farming operation</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`p-8 rounded-xl shadow-lg relative ${
                plan.popular ? "border-2 border-green-500 bg-white" : "bg-white"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium">Most Popular</div>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-2">
                  <span className="text-4xl font-extrabold text-gray-900">{plan.price}</span>
                  {plan.period && <span className="text-gray-600">{plan.period}</span>}
                </div>
                <p className="text-gray-600">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center gap-3">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full py-3 rounded-xl font-semibold ${
                  plan.popular
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-gray-900 hover:bg-gray-800 text-white"
                }`}
                onClick={() => handleSignup(plan.id)}
                disabled={loading === plan.id}
              >
                {loading === plan.id ? "Processing..." : plan.cta}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
