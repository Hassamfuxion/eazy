
"use client"

import { useActionState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { submitOrder, type OrderState } from "@/app/checkout/actions"
import type { Product, InstallmentPlan } from "@/lib/products"
import { cities } from "@/lib/cities"

type CheckoutFormProps = {
  product: Product;
  plan: number;
  installment: InstallmentPlan;
};

export function CheckoutForm({ product, plan, installment }: CheckoutFormProps) {
  const initialState: OrderState = { message: null, errors: {} };
  const [state, dispatch] = useActionState(submitOrder, initialState);
  const formatCurrency = (amount: number) => `Rs. ${amount.toLocaleString()}`;

  return (
    <form action={dispatch} className="space-y-6">
      <input type="hidden" name="productName" value={product.name} />
      <input type="hidden" name="plan" value={`${plan} Months`} />
      <input type="hidden" name="advance" value={formatCurrency(installment.advance)} />
      <input type="hidden" name="monthly" value={formatCurrency(installment.monthly)} />
      <input type="hidden" name="total" value={formatCurrency(installment.total)} />

      <div className="grid grid-cols-1 gap-6">
        <div>
          <Label htmlFor="fullName">Full Name</Label>
          <Input id="fullName" name="fullName" placeholder="e.g. Ahmed Khan" required />
          {state.errors?.fullName && <p className="text-sm font-medium text-destructive mt-1">{state.errors.fullName[0]}</p>}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" name="phone" type="tel" placeholder="0300-1234567" required />
            {state.errors?.phone && <p className="text-sm font-medium text-destructive mt-1">{state.errors.phone[0]}</p>}
          </div>
          <div>
            <Label htmlFor="alternatePhone">Alternate Phone (Optional)</Label>
            <Input id="alternatePhone" name="alternatePhone" type="tel" />
          </div>
        </div>
         <div className="grid md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="email">Email Address (Optional)</Label>
            <Input id="email" name="email" type="email" placeholder="you@example.com" />
            {state.errors?.email && <p className="text-sm font-medium text-destructive mt-1">{state.errors.email[0]}</p>}
          </div>
          <div>
            <Label htmlFor="cnic">CNIC Number</Label>
            <Input id="cnic" name="cnic" placeholder="42201-1234567-8" required />
            {state.errors?.cnic && <p className="text-sm font-medium text-destructive mt-1">{state.errors.cnic[0]}</p>}
          </div>
        </div>
        <div>
          <Label htmlFor="address">Full Delivery Address</Label>
          <Textarea id="address" name="address" placeholder="House No, Street, Area/Colony" required />
          {state.errors?.address && <p className="text-sm font-medium text-destructive mt-1">{state.errors.address[0]}</p>}
        </div>
        <div>
          <Label htmlFor="city">City</Label>
          <Select name="city" required>
            <SelectTrigger id="city">
              <SelectValue placeholder="Select your city" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
           {state.errors?.city && <p className="text-sm font-medium text-destructive mt-1">{state.errors.city[0]}</p>}
        </div>
        <div>
          <Label htmlFor="orderNotes">Order Notes (Optional)</Label>
          <Textarea id="orderNotes" name="orderNotes" placeholder="Any special instructions for delivery." />
        </div>
      </div>
      <Button type="submit" size="lg" className="w-full text-lg py-7">Place Order</Button>
      {state.message && <p className="text-sm font-medium text-destructive mt-2 text-center">{state.message}</p>}
    </form>
  )
}
