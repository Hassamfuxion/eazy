

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { getBrands } from "@/lib/brands"
import Image from "next/image"

export async function TopCategories() {
  const brands = await getBrands();

  if (!brands || brands.length === 0) {
    return null;
  }

  return (
    <section>
      <h2 className="text-3xl font-headline text-center mb-8">Top Brands</h2>
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {brands.map((brand) => (
          <Link href={`/products?brand=${brand.name}`} key={brand.id}>
            <Card className="hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ease-in-out cursor-pointer h-full group bg-white/5 backdrop-blur-sm border-white/10 hover:border-primary/50">
              <CardContent className="flex flex-col items-center justify-center p-4 gap-4">
                 <div className="h-12 w-20 flex items-center justify-center">
                    <Image 
                      src={brand.image} 
                      alt={`${brand.name} logo`} 
                      width={80} 
                      height={48} 
                      className="h-10 object-contain transition-transform duration-300 group-hover:scale-110"
                      unoptimized
                    />
                 </div>
                <span className="font-semibold text-base text-center">{brand.name}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  )
}

    