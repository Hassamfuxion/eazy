
"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getProducts, deleteProduct, type Product, addProduct, updateProduct } from "@/lib/products"
import { getBrands, type Brand } from "@/lib/brands"
import { getCategories, type Category } from "@/lib/categories"
import Image from "next/image"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { PlusCircle, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProductDialog } from "@/components/admin/ProductDialog"
import { DeleteProductDialog } from "@/components/admin/DeleteProductDialog"
import { ImageEditDialog } from "@/components/admin/ImageEditDialog"

export default function DashboardPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsData, categoriesData, brandsData] = await Promise.all([
        getProducts(),
        getCategories(),
        getBrands(),
      ]);
      setProducts(productsData || []);
      setCategories(categoriesData || []);
      setBrands(brandsData || []);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      setProducts([]);
      setCategories([]);
      setBrands([]);
       toast({
        title: "Error",
        description: "Failed to load site data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    let prods = products;
    if (selectedCategory) {
      prods = prods.filter(product => product.category === selectedCategory);
    }
    if (selectedBrand) {
      prods = prods.filter(product => product.brand === selectedBrand);
    }
    return prods;
  }, [products, selectedCategory, selectedBrand]);


  const handleOpenAddDialog = () => {
    setSelectedProduct(null);
    setIsProductDialogOpen(true);
  };

  const handleOpenEditDialog = (product: Product) => {
    setSelectedProduct(product);
    setIsProductDialogOpen(true);
  };
  
  const handleOpenDeleteDialog = (product: Product) => {
    setSelectedProduct(product);
    setIsDeleteDialogOpen(true);
  };

  const handleOpenImageDialog = (product: Product) => {
    setSelectedProduct(product);
    setIsImageDialogOpen(true);
  };

  const handleCloseDialogs = () => {
    setIsProductDialogOpen(false);
    setIsDeleteDialogOpen(false);
    setIsImageDialogOpen(false);
    setSelectedProduct(null);
  };
  
  const handleSelectCategory = (category: string | null) => {
    setSelectedCategory(category);
    setSelectedBrand(null); // Reset brand when category changes
  };
  
  const handleSelectBrand = (brand: string | null) => {
    setSelectedBrand(brand);
    // When a brand is selected, we should also filter by the 'Mobiles' category implicitly
    // or clear the category filter if we want to see a brand across all categories.
    // For now, let's assume brand is a top-level filter independent of category.
    setSelectedCategory(null);
  };

 const handleSaveProduct = async (productData: Omit<Product, 'id'> & { id?: number }) => {
    try {
      if (productData.id) {
        await updateProduct(productData as Product);
        toast({ title: "Success", description: "Product updated successfully." });
      } else {
        await addProduct(productData);
        toast({ title: "Success", description: "Product added successfully." });
      }
      handleCloseDialogs();
      fetchData(); 
    } catch (error) {
      console.error("Failed to save product:", error);
      toast({
        title: "Error",
        description: "Failed to save product.",
        variant: "destructive",
      });
    }
  };

  const handleSaveImage = async (newImageUrl: string) => {
    if (!selectedProduct) return;
    try {
      const updatedProduct = { ...selectedProduct, image: newImageUrl };
      await updateProduct(updatedProduct);
      toast({ title: "Success", description: "Image updated successfully." });
      handleCloseDialogs();
      fetchData();
    } catch (error) {
      console.error("Failed to save image:", error);
      toast({ title: "Error", description: "Failed to update image.", variant: "destructive" });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedProduct) return;
    try {
      await deleteProduct(selectedProduct.id);
      toast({ title: "Success", description: "Product deleted successfully." });
      handleCloseDialogs();
      fetchData(); 
    } catch (error) {
       console.error("Failed to delete product:", error);
       toast({
        title: "Error",
        description: "Failed to delete product.",
        variant: "destructive",
      });
    }
  };


  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-muted-foreground">Manage your store's products.</p>
        </div>
        <Button onClick={handleOpenAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

       <div className="flex flex-col gap-2 mb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <Button
              variant={!selectedCategory && !selectedBrand ? "default" : "outline"}
              onClick={() => {
                  setSelectedCategory(null);
                  setSelectedBrand(null);
              }}
              className="shrink-0"
            >
              All Products
            </Button>
            {categories.map(category => (
              <Button
                key={category.id}
                variant={selectedCategory === category.name ? "default" : "outline"}
                onClick={() => handleSelectCategory(category.name)}
                className="shrink-0"
              >
                {category.name}
              </Button>
            ))}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-t pt-3">
             <span className="text-sm font-medium text-muted-foreground shrink-0">Brands:</span>
            {brands.map(brand => (
            <Button
                key={brand.id}
                variant={selectedBrand === brand.name ? "default" : "outline"}
                onClick={() => handleSelectBrand(brand.name)}
                className="shrink-0"
            >
                {brand.name}
            </Button>
            ))}
        </div>
      </div>
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px] shrink-0">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>In Stock</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 8 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell><Skeleton className="h-[50px] w-[50px] rounded-md" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[250px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[50px]" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : (
                filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <button onClick={() => handleOpenImageDialog(product)} className="rounded-md overflow-hidden hover:ring-2 hover:ring-primary focus:outline-none focus:ring-2 focus:ring-primary">
                        <Image src={product.image} alt={product.name} width={50} height={50} className="object-cover" unoptimized/>
                        <span className="sr-only">Edit Image for {product.name}</span>
                      </button>
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>{product.brand || 'N/A'}</TableCell>
                    <TableCell>Rs. {product.price.toLocaleString()}</TableCell>
                     <TableCell>{product.inStock ? "Yes" : "No"}</TableCell>
                     <TableCell>
                       <DropdownMenu>
                         <DropdownMenuTrigger asChild>
                           <Button variant="ghost" className="h-8 w-8 p-0">
                             <span className="sr-only">Open menu</span>
                             <MoreHorizontal className="h-4 w-4" />
                           </Button>
                         </DropdownMenuTrigger>
                         <DropdownMenuContent align="end">
                           <DropdownMenuItem onClick={() => handleOpenEditDialog(product)}>
                             Edit
                           </DropdownMenuItem>
                           <DropdownMenuItem onClick={() => handleOpenDeleteDialog(product)} className="text-red-500">
                             Delete
                           </DropdownMenuItem>
                         </DropdownMenuContent>
                       </DropdownMenu>
                     </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
           {filteredProducts.length === 0 && !loading && (
             <div className="text-center p-8 text-muted-foreground">
               No products found for the selected filter.
             </div>
           )}
        </CardContent>
      </Card>
      
      <ProductDialog 
        isOpen={isProductDialogOpen}
        onClose={handleCloseDialogs}
        onSave={handleSaveProduct}
        product={selectedProduct}
      />
      <ImageEditDialog
        isOpen={isImageDialogOpen}
        onClose={handleCloseDialogs}
        onSave={handleSaveImage}
        productName={selectedProduct?.name}
        currentImageUrl={selectedProduct?.image}
      />
      <DeleteProductDialog 
        isOpen={isDeleteDialogOpen}
        onClose={handleCloseDialogs}
        onConfirm={handleDeleteConfirm}
        productName={selectedProduct?.name}
      />
    </>
  )
}

    