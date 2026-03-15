
"use server"

import { z } from "zod";
import { addEntry } from "@/lib/entries";
import { getUserSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

const EntrySchema = z.object({
  customerName: z.string().min(3, "Customer Name is required."),
  customerAccountNumber: z.string().min(1, "Customer Account Number is required."),
  itemNumber: z.string().min(1, "Item Number is required."),
  itemCondition: z.enum(["New Item", "Used Item"], { required_error: "Please select an item condition."}),
  paymentMode: z.enum(["Cash", "Transfer"], { required_error: "Please select a payment mode."}),
  paymentAmount: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive("Amount must be a positive number.")
  ),
});

export type EntryState = {
  success: boolean;
  message?: string;
  errors?: {
    [key: string]: string[] | undefined;
  };
}

export async function submitEntry(prevState: EntryState, formData: FormData): Promise<EntryState> {
  try {
    const session = await getUserSession();
    if (!session?.username) {
        return { success: false, message: "Authentication error. Please log in again." };
    }

    const validatedFields = EntrySchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
      console.error("Server-side validation failed:", validatedFields.error.flatten());
      return {
        success: false,
        message: 'Invalid data provided.',
        errors: validatedFields.error.flatten().fieldErrors,
      }
    }

    await addEntry({ ...validatedFields.data, submittedBy: session.username });
    
    revalidatePath("/admin/entries"); // Ensure admin page is revalidated
    
    return { success: true, message: "Entry Submitted Successfully!" };
    
  } catch (error) {
    console.error("Failed to save entry:", error);
    return {
        success: false,
        message: (error instanceof Error) ? error.message : "An unexpected error occurred while saving your entry. Please try again.",
    };
  }
}
