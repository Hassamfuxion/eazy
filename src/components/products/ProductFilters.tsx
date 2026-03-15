
"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type SortOption = 'latest' | 'price-asc' | 'price-desc';

type ProductFiltersProps = {
  productCount: number;
  sortOption: SortOption;
  onSortChange: (value: SortOption) => void;
};

export function ProductFilters({ productCount, sortOption, onSortChange }: ProductFiltersProps) {
  return (
    <div className="flex items-center justify-between bg-card p-4 rounded-lg mb-8 border">
      <div>
        <p className="font-semibold">{productCount} Products found</p>
      </div>
      <div className="flex items-center gap-4">
         <span className="text-muted-foreground">Sort by:</span>
        <Select value={sortOption} onValueChange={(value) => onSortChange(value as SortOption)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="latest">Sort by latest</SelectItem>
            <SelectItem value="price-asc">Sort by price: low to high</SelectItem>
            <SelectItem value="price-desc">Sort by price: high to low</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
