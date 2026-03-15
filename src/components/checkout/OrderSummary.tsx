
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Product, InstallmentPlan } from "@/lib/products"

type OrderSummaryProps = {
  product: Product;
  plan: number;
  installment: InstallmentPlan;
};

export function OrderSummary({ product, plan, installment }: OrderSummaryProps) {
  const formatCurrency = (amount: number) => `Rs. ${amount.toLocaleString()}`;

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="font-headline">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Image
            src={product.image}
            alt={product.name}
            width={80}
            height={80}
            className="rounded-md object-cover"
          />
          <div>
            <p className="font-semibold">{product.name}</p>
            <p className="text-sm text-muted-foreground">{plan}-Month Installment Plan</p>
          </div>
        </div>
        <Separator />
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cash Price</span>
            <span className="font-medium">{formatCurrency(product.price)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Advance Payment</span>
            <span className="font-medium">{formatCurrency(installment.advance)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Monthly Installment</span>
            <span className="font-medium">{formatCurrency(installment.monthly)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery</span>
            <span className="font-medium text-primary">Free</span>
          </div>
        </div>
        <Separator />
        <div className="flex justify-between font-bold text-lg">
          <span>Total Plan Price</span>
          <span>{formatCurrency(installment.total)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
