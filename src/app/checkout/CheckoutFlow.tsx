
"use client";

import { useState, useEffect } from "react";
import { getProductById, type Product, type InstallmentPlan } from "@/lib/products";
import { generateInstallmentPlans } from "@/lib/utils";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { notFound } from "next/navigation";

type CheckoutFlowProps = {
  productId: number;
  plan: number;
};

export default function CheckoutFlow({ productId, plan }: CheckoutFlowProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [installment, setInstallment] = useState<InstallmentPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const fetchedProduct = await getProductById(productId);
        if (!fetchedProduct) {
          notFound();
          return;
        }
        
        const installments = await generateInstallmentPlans(fetchedProduct.price);
        const selectedInstallment = installments[plan];
        
        if (!selectedInstallment) {
          notFound();
          return;
        }
        
        setProduct(fetchedProduct);
        setInstallment(selectedInstallment);

      } catch (error) {
        console.error("Failed to fetch checkout data", error);
        // Handle error state appropriately
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [productId, plan]);

  if (loading) {
    return (
       <div className="flex justify-center items-center py-16">
          <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
       </div>
    );
  }

  if (!product || !installment) {
    // This will be caught by the notFound() in useEffect, but as a fallback
    return notFound();
  }


  return (
    <div className="grid lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Shipping Information</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckoutForm product={product} plan={plan} installment={installment} />
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-1 space-y-6">
        <OrderSummary product={product} plan={plan} installment={installment} />
        <Alert>
            <AlertCircle className="h-4 w-4" />
          <AlertTitle>Order Processing</AlertTitle>
          <AlertDescription>
            After placing your order, it will be processed for delivery. You will receive your product shortly.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
