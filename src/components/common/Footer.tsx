import Link from "next/link";
import Image from "next/image";
import { getSettings } from "@/lib/settings";
import { Mail, MapPin, Phone } from "lucide-react";

export async function AppFooter() {
  const settings = await getSettings();
  const contactDetails = {
    address: "Plot No. R-565, Sector 15-A/2, Buffer Zone North Nazimabad, Karachi, Pakistan",
    email: "info@ezdeal.com.pk",
    phone: "+92 333 4838368",
  };

  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-8 text-muted-foreground">
          
          {/* Logo and About */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image src={settings.logoUrl} alt="Ez Deal Logo" width={settings.logoWidth} height={settings.logoHeight} unoptimized/>
            </Link>
            <p className="text-sm">
              Your trusted partner for electronics on easy installment plans.
            </p>
            <p className="text-sm">© {new Date().getFullYear()} Ez Deal. All rights reserved.</p>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Contact Information</h4>
            <div className="flex items-start gap-3 text-sm">
                <MapPin className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                <span>{contactDetails.address}</span>
            </div>
             <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-primary flex-shrink-0" />
                <a href={`mailto:${contactDetails.email}`} className="hover:text-primary transition-colors">
                  {contactDetails.email}
                </a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-primary flex-shrink-0" />
                <a href={`tel:${contactDetails.phone.replace(/\s/g, '')}`} className="hover:text-primary transition-colors">
                  {contactDetails.phone}
                </a>
              </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Quick Links</h4>
            <ul className="space-y-2 text-sm">
                <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li><Link href="/products" className="hover:text-primary transition-colors">All Products</Link></li>
                <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
