
import { HeroBanner } from '@/components/home/HeroBanner';
import { OfferTicker } from '@/components/home/OfferTicker';
import { TopCategories } from '@/components/home/TopCategories';
import { ProductCard, ProductWithPlans } from '@/components/products/ProductCard';
import { getProducts, type Product } from '@/lib/products';
import { getSettings } from '@/lib/settings';
import { PromoBanner } from '@/components/home/PromoBanner';
import { StatsCounter } from '@/components/home/StatsCounter';
import { generateInstallmentPlans } from '@/lib/utils';
import { FeaturesSection } from '@/components/home/FeaturesSection';

const CategorySection = ({ title, products }: { title: string, products: ProductWithPlans[] }) => {
  if (products.length === 0) return null;
  return (
    <section>
      <h2 className="text-3xl font-bold font-headline text-center mb-8">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="h-full">
              <ProductCard product={product} />
            </div>
          ))}
      </div>
    </section>
  )
}

export default async function Home() {
  const [allProducts, settings] = await Promise.all([
    getProducts(),
    getSettings()
  ]);

  // Pre-calculate installment plans for all products on the server
  const productsWithPlans = await Promise.all(
    allProducts.map(async (product) => {
      const installments = await generateInstallmentPlans(product.price);
      return { ...product, installments };
    })
  );

  const featuredProducts = productsWithPlans.filter(p => p.featured);
  const refrigeratorProducts = productsWithPlans.filter(p => p.category === 'Refrigerators');
  
  const mobileBrands = ['Samsung', 'Infinix', 'Xiaomi', 'Oppo', 'Vivo', 'Tecno'];
  const otherCategories = ['TVs', 'ACs', 'Refrigerators', 'Irons'];
  const allCategoryNames = new Set([...mobileBrands, ...otherCategories]);

  const productCount = allProducts.length;
  const brandCount = mobileBrands.length;
  const categoryCount = allCategoryNames.size;


  return (
    <div className="space-y-16">
      <OfferTicker />
      <HeroBanner />
      <FeaturesSection />
      <StatsCounter 
        productCount={productCount}
        brandCount={brandCount}
        categoryCount={categoryCount}
      />
      <TopCategories />
      
      <CategorySection title="Top Selling Mobile Phones" products={featuredProducts} />
      
      <PromoBanner 
        href="/products?category=TVs" 
        imageUrl={settings.tvBannerUrl}
        alt="Promotional banner for TVs"
        dataAiHint="tv promotion"
      />
      
      <CategorySection title="Latest Refrigerators" products={refrigeratorProducts} />

      <PromoBanner 
        href="/products?category=Refrigerators" 
        imageUrl={settings.refrigeratorBannerUrl}
        alt="Promotional banner for Refrigerators"
        dataAiHint="refrigerator promotion"
      />

    </div>
  );
}
