export function ImpactMetrics() {
  return (
    <section className="py-16 bg-green-600 text-white">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl lg:text-4xl font-extrabold mb-4">Proven Results</h2>
          <p className="text-xl lg:text-2xl font-medium opacity-90">
            "Farmers using AgroSight spotted disease 6.3 days sooner on average."
          </p>
          <div className="grid md:grid-cols-3 gap-8 mt-12">
            <div>
              <div className="text-4xl font-extrabold mb-2">6.3</div>
              <div className="text-green-100">Days Earlier Detection</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold mb-2">94%</div>
              <div className="text-green-100">Accuracy Rate</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold mb-2">$2.4K</div>
              <div className="text-green-100">Avg. Savings per Field</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
