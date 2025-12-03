import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export function FAQSection() {
  const faqs = [
    {
      question: "What satellites do you use?",
      answer:
        "We primarily use Sentinel-2 satellites from the European Space Agency, which provide free, high-resolution multispectral imagery every 5 days. We also integrate data from Landsat and other open-source satellite programs to ensure comprehensive coverage.",
    },
    {
      question: "How accurate are the alerts?",
      answer:
        "Our AI models achieve 94% accuracy in detecting crop stress patterns. We continuously validate our algorithms against ground-truth data and farmer feedback to improve precision and reduce false positives.",
    },
    {
      question: "Do I need special software?",
      answer:
        "No special software required! AgroSight works entirely through your web browser and mobile app. We send alerts via email and SMS, and all data can be exported in standard formats like GeoJSON and CSV.",
    },
    {
      question: "How often do you scan my fields?",
      answer:
        "We process new satellite imagery as soon as it becomes available, typically every 2-5 days depending on weather conditions and satellite coverage. Our system automatically analyzes each new image and sends alerts within hours of detection.",
    },
    {
      question: "What types of crop stress can you detect?",
      answer:
        "Our system can identify various stress indicators including disease onset, nutrient deficiencies, water stress, pest damage, and general plant health decline. We use NDVI and other vegetation indices to detect changes before they're visible to the naked eye.",
    },
  ]

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-4">Frequently Asked Questions</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Everything you need to know about AgroSight</p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border rounded-xl px-6">
                <AccordionTrigger className="text-left font-semibold text-gray-900 hover:text-green-600">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 leading-relaxed">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
