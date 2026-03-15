
"use server"

import { z } from "zod";
import { redirect } from 'next/navigation'
import { addOrder } from "@/lib/orders";

const OrderSchema = z.object({
  fullName: z.string().min(3, "Full name is required"),
  phone: z.string().min(11, "A valid phone number is required"),
  alternatePhone: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal('')),
  cnic: z.string().min(13, "A valid CNIC number is required"),
  address: z.string().min(10, "Full address is required"),
  city: z.string().min(1, "City is required"),
  orderNotes: z.string().optional(),
  productName: z.string(),
  plan: z.string(),
  advance: z.string(),
  monthly: z.string(),
  total: z.string(),
});

export type OrderState = {
  errors?: {
    [key: string]: string[] | undefined;
  };
  message?: string | null;
}

export async function submitOrder(prevState: OrderState, formData: FormData): Promise<OrderState> {
  const validatedFields = OrderSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Validation failed. Please check the fields.',
    }
  }

  const orderData = validatedFields.data;

  try {
    // addOrder now handles setting the default status
    await addOrder(orderData);
  } catch (error) {
    console.error("Failed to save order:", error);
    return {
        message: "We're sorry, but there was an error processing your order. Please try again.",
    };
  }

  redirect('/order-success');
}
