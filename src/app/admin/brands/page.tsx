
"use client"

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Trash2, LoaderCircle, Pencil, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { addBrand, deleteBrand, getBrands, updateBrand, type Brand } from "@/lib/brands";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function BrandsPage() {
  const { toast } = useToast();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  const [brandName, setBrandName] = useState("");
  const [brandImage, setBrandImage] = useState<File | null>(null);
  const [brandImageUrl, setBrandImageUrl] = useState("");
  const [imageSource, setImageSource] = useState<'upload' | 'url'>('upload');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState<Brand | null>(null);

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const brandsData = await getBrands();
      setBrands(brandsData || []);
    } catch (error) {
      console.error("Failed to fetch brands:", error);
      toast({
        title: "Error",
        description: "Failed to load brands.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBrandImage(file);
      setBrandImageUrl(URL.createObjectURL(file)); // For preview
    }
  };
  
  const resetForm = () => {
    setIsEditing(false);
    setEditingBrand(null);
    setBrandName("");
    setBrandImage(null);
    setBrandImageUrl("");
    setImageSource("upload");
    if(fileInputRef.current) fileInputRef.current.value = "";
  }

  const handleEditClick = (brand: Brand) => {
    setIsEditing(true);
    setEditingBrand(brand);
    setBrandName(brand.name);
    setBrandImageUrl(brand.image || "");
    setImageSource(brand.image.startsWith('/uploads/') ? 'upload' : 'url');
    setBrandImage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName) {
      toast({ title: "Missing name", description: "Please provide a brand name.", variant: "destructive" });
      return;
    }
    
    let imageUrl = editingBrand?.image || '';
    
    if (imageSource === 'url') {
      if (!brandImageUrl) {
        toast({ title: "Missing Image URL", description: "Please provide an image URL.", variant: "destructive" });
        return;
      }
      imageUrl = brandImageUrl;
    } else {
       if (!isEditing && !brandImage) {
           toast({ title: "Missing Image", description: "Please upload an image for the new brand.", variant: "destructive" });
           return;
       }
       imageUrl = brandImageUrl;
    }

    setIsSubmitting(true);

    try {
      if (imageSource === 'upload' && brandImage) {
        const uploadFormData = new FormData();
        uploadFormData.append("file", brandImage);

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: uploadFormData,
        });

        if (!uploadResponse.ok) {
          throw new Error('Image upload failed');
        }
        const uploadResult = await uploadResponse.json();
        imageUrl = uploadResult.path;
      }

      if (isEditing && editingBrand) {
        await updateBrand({ id: editingBrand.id, name: brandName, image: imageUrl });
        toast({ title: "Success", description: "Brand updated successfully." });
      } else {
        await addBrand({ name: brandName, image: imageUrl });
        toast({ title: "Success", description: "Brand added successfully." });
      }

      resetForm();
      fetchBrands();
    } catch (error) {
      console.error("Failed to save brand:", error);
      toast({
        title: "Error",
        description: `Failed to ${isEditing ? 'update' : 'add'} brand.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDeleteDialog = (brand: Brand) => {
    setBrandToDelete(brand);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!brandToDelete) return;
    try {
      await deleteBrand(brandToDelete.id);
      toast({ title: "Success", description: "Brand deleted successfully." });
      fetchBrands();
    } catch (error) {
       console.error("Failed to delete brand:", error);
       toast({
        title: "Error",
        description: "Failed to delete brand.",
        variant: "destructive",
      });
    } finally {
      setIsDeleteDialogOpen(false);
      setBrandToDelete(null);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Brands</h1>
          <p className="text-muted-foreground">Manage your store's product brands and logos.</p>
        </div>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>{isEditing ? 'Edit Brand' : 'Add New Brand'}</CardTitle>
              <CardDescription>{isEditing ? `Editing: ${editingBrand?.name}` : 'Create a new brand for your products.'}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="brand-name">Brand Name</Label>
                  <Input 
                    id="brand-name" 
                    placeholder="e.g., Samsung"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-4 rounded-md border p-4">
                   <Label>Brand Logo</Label>
                    <RadioGroup value={imageSource} onValueChange={(value) => setImageSource(value as 'upload' | 'url')} className="flex gap-4">
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="upload" id="upload" />
                          <Label htmlFor="upload">Upload</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="url" id="url" />
                          <Label htmlFor="url">URL</Label>
                      </div>
                    </RadioGroup>

                    {imageSource === 'upload' ? (
                       <Input 
                          id="brand-image-file" 
                          type="file" 
                          accept="image/*"
                          onChange={handleFileChange}
                          ref={fileInputRef}
                          disabled={isSubmitting}
                        />
                    ) : (
                       <Input 
                          id="brand-image-url" 
                          type="url"
                          placeholder="https://example.com/logo.png"
                          value={brandImageUrl}
                          onChange={(e) => setBrandImageUrl(e.target.value)}
                          disabled={isSubmitting}
                        />
                    )}
                    {brandImageUrl && (
                      <div className="relative w-full h-24 bg-muted rounded-md mt-2">
                         <Image src={brandImageUrl} alt="Preview" fill objectFit="contain" className="rounded-md" unoptimized/>
                      </div>
                    )}
                </div>
                 <div className="flex flex-col gap-2">
                    <Button type="submit" disabled={isSubmitting} className="w-full">
                        {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : isEditing ? <Pencil className="mr-2 h-4 w-4" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                        {isEditing ? 'Save Changes' : 'Add Brand'}
                    </Button>
                    {isEditing && (
                        <Button type="button" variant="outline" onClick={resetForm} disabled={isSubmitting}>
                            <X className="mr-2 h-4 w-4" />
                            Cancel Edit
                        </Button>
                    )}
                 </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader>
                <CardTitle>Existing Brands</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Logo</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 4 }).map((_, index) => (
                      <TableRow key={index}>
                        <TableCell><Skeleton className="h-[40px] w-[60px] rounded-md" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    brands.map((brand) => (
                      <TableRow key={brand.id}>
                        <TableCell>
                          <Image src={brand.image} alt={brand.name} width={60} height={40} className="rounded-md object-contain bg-muted p-1" unoptimized />
                        </TableCell>
                        <TableCell className="font-medium">{brand.name}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleEditClick(brand)}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(brand)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will permanently delete the <strong>{brandToDelete?.name}</strong> brand. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    