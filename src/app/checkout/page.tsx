
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import CheckoutFlow from './CheckoutFlow';

function CheckoutSkeleton() {
    return (
        <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-12 w-full mt-4" />
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-1">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-3/4" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-20 w-20 rounded-md" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                        </div>
                        <Skeleton className="h-px w-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                        </div>
                         <Skeleton className="h-px w-full" />
                         <Skeleton className="h-8 w-1/2" />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const productId = Number(params?.productId);
  const plan = Number(params?.plan);

  if (isNaN(productId) || isNaN(plan)) {
    notFound();
  }

  return (
    <div className="container mx-auto">
      <h1 className="text-4xl font-headline text-center mb-8">Checkout</h1>
      <Suspense fallback={<CheckoutSkeleton />}>
        <CheckoutFlow productId={productId} plan={plan} />
      </Suspense>
    </div>
  )
}
