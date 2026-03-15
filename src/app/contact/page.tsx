import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  const contactDetails = {
    address: "Plot No. R-565, Sector 15-A/2, Buffer Zone North Nazimabad, Karachi, Pakistan",
    email: "info@ezdeal.com.pk",
    phone: "+92 333 4838368",
  };

  const mapSrc = "https://maps.google.com/maps?q=Plot%20No.%20R-565,%20Sector%2015-A/2,%20Buffer%20Zone%20North%20Nazimabad,%20Karachi,%20Pakistan&t=&z=15&ie=UTF8&iwloc=&output=embed";

  return (
    <div className="container mx-auto">
      <h1 className="text-4xl font-headline text-center mb-8">Contact Us</h1>
      <div className="grid md:grid-cols-2 gap-12 items-start">
        <div>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline">Get In Touch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-lg">
              <div className="flex items-start gap-4">
                <MapPin className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                <p className="text-muted-foreground">{contactDetails.address}</p>
              </div>
              <div className="flex items-center gap-4">
                <Mail className="h-6 w-6 text-primary flex-shrink-0" />
                <a href={`mailto:${contactDetails.email}`} className="text-muted-foreground hover:text-primary transition-colors">
                  {contactDetails.email}
                </a>
              </div>
              <div className="flex items-center gap-4">
                <Phone className="h-6 w-6 text-primary flex-shrink-0" />
                <a href={`tel:${contactDetails.phone.replace(/\s/g, '')}`} className="text-muted-foreground hover:text-primary transition-colors">
                  {contactDetails.phone}
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="rounded-lg overflow-hidden border shadow-lg">
            <iframe
                src={mapSrc}
                width="100%"
                height="450"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Office Location"
            ></iframe>
        </div>
      </div>
    </div>
  );
}
