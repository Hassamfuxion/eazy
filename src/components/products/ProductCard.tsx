import Image from "next/image"
import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Product, InstallmentDetails } from "@/lib/products"
import { Badge } from "@/components/ui/badge"

export type ProductWithPlans = Product & { installments: InstallmentDetails };

type ProductCardProps = {
  product: ProductWithPlans;
};

const formatCurrency = (amount: number) => `Rs. ${amount.toLocaleString()}`;

export function ProductCard({ product }: ProductCardProps) {
  const { installments } = product;
  const planKeys = Object.keys(installments);
  const firstPlanKey = Number(planKeys[0]);
  const firstPlan = installments[firstPlanKey];

  return (
    <div className="group relative h-full rounded-lg transition-all duration-300">
      <Card className="h-full flex flex-col overflow-hidden rounded-lg bg-card text-card-foreground border border-transparent transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 bg-white/5 backdrop-blur-sm">
        <CardHeader className="p-0 relative">
          {product.inStock === false && (
              <Badge variant="destructive" className="absolute top-2 left-2 z-10">Out of Stock</Badge>
          )}
          <Link href={`/products/${product.id}`} className="block">
            <Image
              src={product.image}
              alt={product.name}
              data-ai-hint={`${product.category.toLowerCase()} electronics`}
              width={400}
              height={400}
              className="object-contain w-full h-48 sm:h-60"
            />
          </Link>
        </CardHeader>
        <CardContent className="p-4 flex-grow relative">
            <div className="flex-grow">
              <CardTitle className="text-lg font-body tracking-normal leading-tight mb-2 font-semibold">
                <Link href={`/products/${product.id}`} className="hover:text-primary transition-colors">
                  {product.name}
                </Link>
              </CardTitle>
              {firstPlan && (
                <div className="text-sm text-muted-foreground">
                  From <span className="font-semibold text-primary text-base">{formatCurrency(firstPlan.total)}</span>
                </div>
              )}
            </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex flex-col items-start gap-3 relative">
          <div className="flex flex-wrap gap-2">
            {planKeys.map(plan => (
              <Badge key={plan} variant="secondary">{plan} Months</Badge>
            ))}
          </div>
          <Button asChild className="w-full mt-2" disabled={!product.inStock}>
            <Link href={`/products/${product.id}`}>{product.inStock ? 'View Details & Plans' : 'Out of Stock'}</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
