
"use client";

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import Autoplay from "embla-carousel-autoplay"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { getSettings, type Banner } from "@/lib/settings";
import { Skeleton } from "../ui/skeleton";

export function HeroBanner() {
  const [banners, setBanners] = React.useState<Banner[]>([]);
  const [loading, setLoading] = React.useState(true);

  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  )

  React.useEffect(() => {
    async function fetchBanners() {
        try {
            const settings = await getSettings();
            setBanners(settings.banners || []);
        } catch (error) {
            console.error("Failed to fetch banners", error);
            setBanners([]);
        } finally {
            setLoading(false);
        }
    }
    fetchBanners();
  }, []);

  if (loading) {
    return <Skeleton className="w-full aspect-[16/7] rounded-lg" />;
  }

  if (banners.length === 0) {
    return null; // Don't render anything if there are no banners
  }

  return (
    <Carousel
      className="w-full"
      plugins={[plugin.current]}
      onMouseEnter={plugin.current.stop}
      onMouseLeave={plugin.current.reset}
    >
      <div className="rounded-lg overflow-hidden">
        <CarouselContent>
          {banners.map((banner, index) => (
            <CarouselItem key={banner.id || index}>
              <Link href={banner.href || "#"} className="block w-full">
                {/* Desktop Image */}
                <Image
                  src={banner.desktopImageUrl}
                  alt={`Hero Banner ${index + 1}`}
                  width={1600}
                  height={600}
                  className="w-full h-auto object-contain hidden md:block"
                  priority={index === 0}
                  unoptimized
                />
                 {/* Mobile Image */}
                 <Image
                  src={banner.mobileImageUrl || banner.desktopImageUrl} // Fallback to desktop image
                  alt={`Hero Banner ${index + 1}`}
                  width={800}
                  height={800}
                  className="w-full h-auto object-contain block md:hidden"
                  priority={index === 0}
                  unoptimized
                />
                <span className="sr-only">{`Hero Banner ${index + 1}`}</span>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>
      <CarouselPrevious className="absolute left-4" />
      <CarouselNext className="absolute right-4" />
    </Carousel>
  )
}
