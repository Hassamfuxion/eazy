
import { getProducts } from '@/lib/products';
import { ProductGrid } from '@/components/products/ProductGrid';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { generateInstallmentPlans } from '@/lib/utils';

function ProductsLoading() {
  return (
    <div>
       <div className="flex items-center justify-between bg-card p-4 rounded-lg mb-8 border">
        <div>
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="flex items-center gap-4">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-10 w-44" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-lg border bg-card text-card-foreground shadow-sm flex flex-col">
              <Skeleton className="h-48 sm:h-60 w-full" />
              <div className="p-4 flex-grow flex flex-col">
                  <Skeleton className="h-5 w-4/5 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-3" />
                  <Skeleton className="h-4 w-1/3" />
              </div>
              <div className="p-4 pt-0">
                  <Skeleton className="h-10 w-full mt-2" />
              </div>
            </div>
        ))}
      </div>
    </div>
  )
}


export default async function ProductsPage() {
  // Fetch all products on the server
  const allProducts = await getProducts();
  
  // Pre-calculate installment plans for all products on the server
  const productsWithPlans = await Promise.all(
    allProducts.map(async (product) => {
      const installments = await generateInstallmentPlans(product.price);
      return { ...product, installments };
    })
  );

  return (
    <Suspense fallback={<ProductsLoading />}>
        <ProductGrid allProducts={productsWithPlans} />
    </Suspense>
  );
}
