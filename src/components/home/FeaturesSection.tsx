import { Card, CardContent } from "@/components/ui/card"
import { Lordicon } from "@/components/common/Lordicon"

type Feature = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
};

const features: Feature[] = [
  {
    icon: (props) => (
      <Lordicon
        {...props}
        src="https://cdn.lordicon.com/bpmglzll.json"
        colors="primary:#ffffff"
      />
    ),
    title: "Free Delivery",
  },
  {
    icon: (props) => (
      <Lordicon
        {...props}
        src="https://cdn.lordicon.com/ddgirohb.json"
        colors="primary:#ebe6ef,secondary:#ffffff,tertiary:#911051"
      />
    ),
    title: "Easy Verification Process",
  },
  {
    icon: (props) => (
      <Lordicon
        {...props}
        src="https://cdn.lordicon.com/pmawqxvu.json"
        colors="primary:#ebe6ef,secondary:#646e78,tertiary:#b4b4b4"
      />
    ),
    title: "No Bank Account / Card Required",
  },
  {
    icon: (props) => (
      <Lordicon
        {...props}
        src="https://cdn.lordicon.com/hnqamtrw.json"
        colors="primary:#ebe6ef,secondary:#5c0a33"
      />
    ),
    title: "No Documentation Charges",
  },
]

export function FeaturesSection() {
  return (
    <section>
      <Card className="bg-white/5 backdrop-blur-sm border-white/10">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row items-center gap-3 justify-center"
                >
                  <Icon className="w-10 h-10" />
                  <span className="font-medium text-sm">{feature.title}</span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
