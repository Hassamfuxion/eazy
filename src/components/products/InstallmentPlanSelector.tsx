
"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import type { Product, InstallmentDetails } from "@/lib/products"

type InstallmentPlanSelectorProps = {
  product: Product;
  installments: InstallmentDetails;
};

export function InstallmentPlanSelector({ product, installments }: InstallmentPlanSelectorProps) {
  const planKeys = Object.keys(installments).map(Number);
  const [selectedPlan, setSelectedPlan] = useState<number>(planKeys[0] || 6);

  const formatCurrency = (amount: number) => `Rs. ${amount.toLocaleString()}`;

  const currentInstallment = useMemo(() => {
    return installments[selectedPlan];
  }, [selectedPlan, installments]);

  if (!product.inStock) {
    return (
       <Button size="lg" className="w-full text-lg py-7" disabled>
          Currently Out of Stock
       </Button>
    )
  }

  return (
    <div className="space-y-6">
      
       {currentInstallment && (
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">Plan Price</p>
          <p className="text-4xl font-bold text-primary">{formatCurrency(currentInstallment.total)}</p>
        </div>
      )}

      <div>
        <h3 className="text-lg font-semibold mb-3">Choose Your Installment Plan</h3>
        <RadioGroup
          onValueChange={(value) => setSelectedPlan(Number(value))}
          defaultValue={String(selectedPlan)}
          className="grid grid-cols-2 md:grid-cols-3 gap-4"
        >
          {planKeys.map((plan) => (
            <div key={plan}>
              <RadioGroupItem value={String(plan)} id={`plan-${plan}`} className="sr-only" />
              <Label
                htmlFor={`plan-${plan}`}
                className={`flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 font-semibold hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors ${selectedPlan === plan ? 'border-primary ring-2 ring-primary' : ''}`}
              >
                {plan} Months
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {currentInstallment && selectedPlan && (
        <Card className="bg-background/50">
          <CardContent className="p-6 grid grid-cols-2 gap-4 text-center">
             <div>
                <p className="text-sm text-muted-foreground">Monthly Installment</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(currentInstallment.monthly)}</p>
             </div>
             <div>
                <p className="text-sm text-muted-foreground">Advance Payment</p>
                <p className="text-xl font-bold">{formatCurrency(currentInstallment.advance)}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Button asChild size="lg" className="w-full text-lg py-7" disabled={!selectedPlan}>
        <Link href={selectedPlan ? `/checkout?productId=${product.id}&plan=${selectedPlan}` : '#'}>
          Proceed to Checkout
        </Link>
      </Button>
    </div>
  );
}
