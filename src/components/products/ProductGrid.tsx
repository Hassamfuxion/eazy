
"use client"

import { useState, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ProductCard, type ProductWithPlans } from '@/components/products/ProductCard';
import { ProductFilters, type SortOption } from '@/components/products/ProductFilters';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

const mobileBrands = ['Samsung', 'Infinix', 'Xiaomi', 'Oppo', 'Vivo', 'Tecno'];
const otherCategories = ['Mobiles', 'TVs', 'ACs', 'Refrigerators', 'Irons', 'Monitors'];


function ProductGridComponent({ allProducts }: { allProducts: ProductWithPlans[] }) {
  const router = useRouter();
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const searchParams = useSearchParams();
  
  const selectedCategory = searchParams.get('category');
  const selectedBrand = searchParams.get('brand');
  const searchQuery = searchParams.get('search');

  const handleFilterChange = (type: 'category' | 'brand', value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    
    // Always clear search query when a filter is applied
    params.delete('search');

    if (type === 'category') {
        params.delete('brand'); // Clear brand when category changes
        if (value) {
            params.set('category', value);
        } else {
            params.delete('category');
        }
    } else { // type === 'brand'
        // When filtering by brand, we are implicitly in the 'Mobiles' category
        params.set('category', 'Mobiles'); 
        if (value) {
            params.set('brand', value);
        } else {
            params.delete('brand');
        }
    }

    router.push(`/products?${params.toString()}`);
  }


  const filteredProducts = useMemo(() => {
    let products = allProducts;

    if (searchQuery) {
        return products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    if (selectedBrand) {
        products = products.filter(p => p.brand === selectedBrand);
    } else if (selectedCategory) {
        products = products.filter(p => p.category === selectedCategory);
    }
    
    return products;
  }, [allProducts, selectedCategory, selectedBrand, searchQuery]);

  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];
    switch (sortOption) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'latest':
      default:
        // Assuming higher ID is newer
        sorted.sort((a, b) => b.id - a.id);
        break;
    }
    return sorted;
  }, [filteredProducts, sortOption]);
  
  const getPageTitle = () => {
    if (searchQuery) {
        return `Search results for "${searchQuery}"`;
    }
    if (selectedBrand) {
        return `${selectedBrand} Mobiles`;
    }
    if (selectedCategory) {
        return selectedCategory;
    }
    return 'All Products';
  }


  return (
    <div>
      <h1 className="text-4xl font-headline mb-6 text-center">
        {getPageTitle()}
      </h1>

      <div className="flex flex-col gap-3 mb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <Button
              variant={!selectedCategory && !selectedBrand ? "default" : "outline"}
              onClick={() => {
                  const params = new URLSearchParams();
                  router.push(`/products?${params.toString()}`);
              }}
              className="shrink-0"
            >
              All Products
            </Button>
            {otherCategories.map(cat => (
              <Button
                key={cat}
                variant={selectedCategory === cat && !selectedBrand ? "default" : "outline"}
                onClick={() => handleFilterChange('category', cat)}
                className="shrink-0"
              >
                {cat}
              </Button>
            ))}
        </div>
         {selectedCategory === 'Mobiles' && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-t pt-3">
                 <Button
                    variant={!selectedBrand ? "secondary" : "outline"}
                    onClick={() => handleFilterChange('brand', null)}
                    className="shrink-0"
                    >
                    All Mobiles
                </Button>
                {mobileBrands.map(brand => (
                <Button
                    key={brand}
                    variant={selectedBrand === brand ? "default" : "outline"}
                    onClick={() => handleFilterChange('brand', brand)}
                    className="shrink-0"
                >
                    {brand}
                </Button>
                ))}
            </div>
         )}
      </div>

      <ProductFilters
        productCount={sortedProducts.length}
        sortOption={sortOption}
        onSortChange={setSortOption}
      />
      
      {sortedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-xl text-muted-foreground">
            No products found for your criteria.
          </p>
        </div>
      )}
    </div>
  );
}


// The main component exported from this file wraps the logic in a Suspense boundary.
// This is a pattern recommended by the Next.js team to handle search parameters in Client Components.
export function ProductGrid({ allProducts }: { allProducts: ProductWithPlans[] }) {
    return (
        <Suspense fallback={<div>Loading filters...</div>}>
            <ProductGridComponent allProducts={allProducts} />
        </Suspense>
    )
}
