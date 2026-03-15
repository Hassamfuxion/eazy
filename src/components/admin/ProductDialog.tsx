
"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { ProductEditForm } from "./ProductEditForm"
import type { Product } from "@/lib/products"

type ProductDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'> & { id?: number }) => void;
  product: Product | null;
}

export function ProductDialog({ isOpen, onClose, onSave, product }: ProductDialogProps) {
  const title = product ? "Edit Product" : "Add New Product";
  const description = product ? "Make changes to the product details below." : "Fill in the form to add a new product to your store.";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="max-h-[80vh] overflow-y-auto pr-4">
          <ProductEditForm
            product={product}
            onSave={onSave}
            onCancel={onClose}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
