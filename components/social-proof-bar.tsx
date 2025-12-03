import Image from "next/image"

export function SocialProofBar() {
  const partners = [
    { name: "USDA", logo: "/placeholder.svg?height=40&width=120" },
    { name: "Land-Grant University", logo: "/placeholder.svg?height=40&width=120" },
    { name: "SmallFarm Co-op", logo: "/placeholder.svg?height=40&width=120" },
  ]

  return (
    <section className="py-12 bg-gray-50 border-y">
      <div className="container mx-auto px-4">
        <p className="text-center text-gray-600 mb-8 font-medium">Trusted by leading agricultural organizations</p>
        <div className="flex justify-center items-center gap-12 opacity-60">
          {partners.map((partner, index) => (
            <div key={index} className="grayscale hover:grayscale-0 transition-all">
              <Image
                src={partner.logo || "/placeholder.svg"}
                alt={partner.name}
                width={120}
                height={40}
                className="h-10 w-auto"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
