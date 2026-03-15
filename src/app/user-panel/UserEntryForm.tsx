
"use client";

import { useEffect, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, AlertCircle } from "lucide-react";
import { submitEntry, type EntryState } from "./actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
      Submit Entry
    </Button>
  );
}

export function UserEntryForm({ username }: { username: string }) {
  const { toast } = useToast();
  
  const initialState: EntryState = { message: "", errors: {}, success: false };
  const [state, dispatch] = useActionState(submitEntry, initialState);

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Entry Submitted!",
        description: "Your entry has been successfully recorded.",
      });
      // The form does not automatically reset with useFormState, this needs to be handled manually
      // or by re-rendering the component with a key. For now, a success message is sufficient.
    } else if (state.message && !state.errors) { // An error message that is not a validation error
        toast({
            title: "Submission Failed",
            description: state.message,
            variant: "destructive",
        });
    }
  }, [state, toast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Entry</CardTitle>
        <CardDescription>Fill out the form below to submit a new payment entry.</CardDescription>
      </CardHeader>
      <form action={dispatch}>
        <CardContent className="space-y-6">
          
          <div className="space-y-2">
            <Label htmlFor="customerName">Customer Name</Label>
            <Input id="customerName" name="customerName" />
            {state.errors?.customerName && <p className="text-sm text-destructive mt-1">{state.errors.customerName[0]}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="customerAccountNumber">Customer Account Number</Label>
            <Input id="customerAccountNumber" name="customerAccountNumber" />
            {state.errors?.customerAccountNumber && <p className="text-sm text-destructive mt-1">{state.errors.customerAccountNumber[0]}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="itemNumber">Item Number</Label>
            <Input id="itemNumber" name="itemNumber" />
            {state.errors?.itemNumber && <p className="text-sm text-destructive mt-1">{state.errors.itemNumber[0]}</p>}
          </div>

          <div className="space-y-2">
            <Label>Item Condition</Label>
            <RadioGroup
              name="itemCondition"
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="New Item" id="new" />
                <Label htmlFor="new">New Item</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Used Item" id="used" />
                <Label htmlFor="used">Used Item</Label>
              </div>
            </RadioGroup>
            {state.errors?.itemCondition && <p className="text-sm text-destructive mt-1">{state.errors.itemCondition[0]}</p>}
          </div>

          <div className="space-y-2">
            <Label>Payment</Label>
            <div className="flex flex-col sm:flex-row gap-2 items-start">
              <div className="w-full sm:w-1/2">
                <Select name="paymentMode">
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Transfer">Transfer</SelectItem>
                  </SelectContent>
                </Select>
                 {state.errors?.paymentMode && <p className="text-sm text-destructive mt-1">{state.errors.paymentMode[0]}</p>}
              </div>
              <div className="w-full sm:w-1/2">
                <Input
                  name="paymentAmount"
                  type="number"
                  placeholder="Enter amount"
                  step="0.01"
                />
                 {state.errors?.paymentAmount && <p className="text-sm text-destructive mt-1">{state.errors.paymentAmount[0]}</p>}
              </div>
            </div>
          </div>
          
           {state.message && !state.success && !state.errors && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
