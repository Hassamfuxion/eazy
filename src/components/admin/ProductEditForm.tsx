
"use client"

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Product } from "@/lib/products";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import { LoaderCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getCategories, type Category } from "@/lib/categories";
import { getBrands, type Brand } from "@/lib/brands";

const ramOptions = ["2GB", "3GB", "4GB", "6GB", "8GB", "12GB", "16GB", "18GB", "24GB"];
const storageOptions = ["16GB", "32GB", "64GB", "128GB", "256GB", "512GB", "1TB"];

type MobileSpecs = {
  "RAM": string;
  "Storage": string;
  "Screen Size": string;
  "Main Camera": string;
  "Front Camera": string;
  "Battery": string;
  "Processor": string;
  "description"?: string;
}

const emptyMobileSpecs: MobileSpecs = {
    "RAM": "",
    "Storage": "",
    "Screen Size": "",
    "Main Camera": "",
    "Front Camera": "",
    "Battery": "",
    "Processor": "",
};


const emptyProduct: Omit<Product, 'id' | 'specifications'> & { id?: number, specifications: string | Partial<MobileSpecs> } = {
  id: undefined,
  name: '',
  description: '',
  category: '',
  brand: '',
  image: 'https://placehold.co/800x800.png',
  price: 0,
  specifications: {},
  featured: false,
  inStock: true,
};

type ProductEditFormProps = {
  product: Product | null;
  onSave: (product: Omit<Product, 'id'> & { id?: number }) => void;
  onCancel: () => void;
};

export function ProductEditForm({ product, onCancel, onSave }: ProductEditFormProps) {
  const [formData, setFormData] = useState(emptyProduct);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageSource, setImageSource] = useState<'upload' | 'url'>('upload');
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  useEffect(() => {
      async function fetchData() {
          const [cats, brs] = await Promise.all([getCategories(), getBrands()]);
          setCategories(cats);
          setBrands(brs);
      }
      fetchData();
  }, []);

  useEffect(() => {
    if (product) {
      let specsForState: string | Partial<MobileSpecs>;

      if (product.category === 'Mobiles') {
        let parsedSpecs: Partial<MobileSpecs> = {};
        if (typeof product.specifications === 'string') {
          try {
            const parsed = JSON.parse(product.specifications);
            if (typeof parsed === 'object' && parsed !== null) {
              parsedSpecs = parsed;
            }
          } catch {
            product.specifications.split('\n').forEach(line => {
              const [key, ...valueParts] = line.split(':');
              const keyTrimmed = key.trim() as keyof MobileSpecs;
              const valueTrimmed = valueParts.join(':').trim();
              if (keyTrimmed && valueTrimmed) {
                parsedSpecs[keyTrimmed] = valueTrimmed;
              }
            });
          }
        } else if (typeof product.specifications === 'object' && product.specifications !== null) {
          parsedSpecs = product.specifications as Partial<MobileSpecs>;
        }
        
        const fullSpecs: MobileSpecs = { ...emptyMobileSpecs };
        for (const key of Object.keys(fullSpecs) as Array<keyof MobileSpecs>) {
             fullSpecs[key] = parsedSpecs[key] || '';
        }
        specsForState = fullSpecs;
        
      } else {
        if (typeof product.specifications === 'object' && product.specifications !== null) {
          specsForState = Object.entries(product.specifications).map(([key, value]) => `${key}: ${value}`).join('\n');
        } else {
          specsForState = product.specifications || '';
        }
      }

      setFormData({
        id: product.id,
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        brand: product.brand || 'none',
        image: product.image || 'https://placehold.co/800x800.png',
        price: product.price || 0,
        featured: product.featured || false,
        inStock: product.inStock ?? true,
        specifications: specsForState
      });

      if (product.image?.startsWith('/uploads/')) {
        setImageSource('upload');
      } else {
        setImageSource('url');
      }
    } else {
      setFormData({
        ...emptyProduct,
        specifications: emptyProduct.category === 'Mobiles' ? { ...emptyMobileSpecs } : ''
      });
      setImageSource('upload');
    }
  }, [product]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({...prev, [name]: checked}));
    } else {
        setFormData(prev => ({ ...prev, [name]: name === 'price' ? Number(value) : value }));
    }
  };

  const handleSpecChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({
        ...prev,
        specifications: {
            ...((typeof prev.specifications === 'object' ? prev.specifications : {}) as MobileSpecs),
            [name]: value
        }
      }));
  }

  const handleSelectSpecChange = (name: keyof MobileSpecs, value: string) => {
    setFormData(prev => ({
        ...prev,
        specifications: {
            ...((typeof prev.specifications === 'object' ? prev.specifications : {}) as MobileSpecs),
            [name]: value
        }
      }));
  }
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const { path } = await response.json();
      setFormData(prev => ({ ...prev, image: path }));
    } catch (error) {
      console.error("Failed to upload image:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let specsObject: {[key: string]: string} = {};

    if (formData.category !== 'Mobiles' && typeof formData.specifications === 'string') {
        specsObject = (formData.specifications || '').split('\n').reduce((acc, line) => {
            const [key, ...valueParts] = line.split(':');
            if (key && valueParts.length > 0) {
                acc[key.trim()] = valueParts.join(':').trim();
            }
            return acc;
        }, {} as {[key: string]: string});
    } else if (formData.category === 'Mobiles' && typeof formData.specifications === 'object') {
        Object.entries(formData.specifications).forEach(([key, value]) => {
            if (value) {
                specsObject[key] = value;
            }
        });
    }


    const finalData = { 
      ...formData, 
      specifications: specsObject,
      brand: formData.brand === 'none' ? '' : formData.brand 
    };

    onSave(finalData);
  };
  
  const renderSpecifications = () => {
    if (formData.category === 'Mobiles') {
        const specs = (typeof formData.specifications === 'object' ? formData.specifications : emptyMobileSpecs) as MobileSpecs;
        return (
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="RAM">RAM</Label>
                    <Select name="RAM" value={specs.RAM || ''} onValueChange={(value) => handleSelectSpecChange('RAM', value)}>
                        <SelectTrigger id="RAM"><SelectValue placeholder="Select RAM" /></SelectTrigger>
                        <SelectContent>{ramOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="Storage">Storage</Label>
                    <Select name="Storage" value={specs.Storage || ''} onValueChange={(value) => handleSelectSpecChange('Storage', value)}>
                        <SelectTrigger id="Storage"><SelectValue placeholder="Select Storage" /></SelectTrigger>
                        <SelectContent>{storageOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="Screen Size">Screen Size (inches)</Label>
                    <Input id="Screen Size" name="Screen Size" value={specs["Screen Size"] || ''} onChange={handleSpecChange} placeholder="e.g., 6.7" />
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="Main Camera">Main Camera (MP)</Label>
                    <Input id="Main Camera" name="Main Camera" value={specs["Main Camera"] || ''} onChange={handleSpecChange} placeholder="e.g., 108" />
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="Front Camera">Front Camera (MP)</Label>
                    <Input id="Front Camera" name="Front Camera" value={specs["Front Camera"] || ''} onChange={handleSpecChange} placeholder="e.g., 32" />
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="Battery">Battery (mAh)</Label>
                    <Input id="Battery" name="Battery" value={specs["Battery"] || ''} onChange={handleSpecChange} placeholder="e.g., 5000" />
                 </div>
                 <div className="space-y-2 col-span-2">
                    <Label htmlFor="Processor">Processor</Label>
                    <Input id="Processor" name="Processor" value={specs["Processor"] || ''} onChange={handleSpecChange} placeholder="e.g., Snapdragon 8 Gen 2" />
                 </div>
            </div>
        )
    }
    
    const specValue = typeof formData.specifications === 'string' ? formData.specifications : '';
    
    return (
        <div>
            <Textarea
              id="specifications"
              name="specifications"
              value={specValue}
              onChange={handleChange}
              rows={5}
              placeholder="Enter one spec per line, e.g.&#10;Screen Size: 55 inches&#10;Resolution: 4K UHD"
            />
            <p className="text-xs text-muted-foreground mt-2">Enter each specification on a new line, like "RAM: 8GB".</p>
        </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Product Name</Label>
        <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={4} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="specifications">Specifications</Label>
        {renderSpecifications()}
      </div>

       <div className="space-y-4 rounded-md border p-4">
          <Label htmlFor="image">Product Image</Label>
          <RadioGroup value={imageSource} onValueChange={(value) => setImageSource(value as 'upload' | 'url')} className="flex gap-4">
              <div className="flex items-center space-x-2">
                  <RadioGroupItem value="upload" id="upload" />
                  <Label htmlFor="upload">Upload Image</Label>
              </div>
              <div className="flex items-center space-x-2">
                  <RadioGroupItem value="url" id="url" />
                  <Label htmlFor="url">Image URL</Label>
              </div>
          </RadioGroup>

          <div className="flex items-center gap-4">
             <div className="relative w-24 h-24 rounded-md border flex items-center justify-center bg-muted/50 shrink-0">
                {isUploading ? (
                  <LoaderCircle className="w-6 h-6 animate-spin" />
                ) : (
                  <Image src={formData.image} alt="Product image" width={96} height={96} className="rounded-md object-contain" unoptimized />
                )}
              </div>

              {imageSource === 'upload' ? (
                 <div className="w-full">
                    <Input id="image-upload" name="image-upload" type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} className="sr-only" disabled={isUploading} />
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                        {isUploading ? "Uploading..." : "Choose File"}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">Click to upload a new picture.</p>
                 </div>
              ) : (
                  <div className="w-full">
                     <Input 
                        id="image-url" 
                        name="image" 
                        type="url" 
                        placeholder="https://example.com/image.png" 
                        value={formData.image} 
                        onChange={handleChange} 
                      />
                      <p className="text-xs text-muted-foreground mt-2">Paste the full URL of the image.</p>
                  </div>
              )}
          </div>
       </div>

       <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select name="category" required value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value, specifications: value === 'Mobiles' ? {...emptyMobileSpecs} : '' }))}>
                <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                    {categories.map((cat) => <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>)}
                </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="brand">Brand (Optional)</Label>
            <Select name="brand" value={formData.brand} onValueChange={(value) => setFormData(prev => ({ ...prev, brand: value }))}>
                <SelectTrigger id="brand">
                    <SelectValue placeholder="Select brand (if applicable)" />
                </SelectTrigger>
                <SelectContent>
                     <SelectItem value="none">None</SelectItem>
                    {brands.map((brand) => <SelectItem key={brand.id} value={brand.name}>{brand.name}</SelectItem>)}
                </SelectContent>
            </Select>
          </div>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Total Price (Rs.)</Label>
          <Input id="price" name="price" type="number" value={formData.price} onChange={handleChange} required />
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <Switch id="featured" name="featured" checked={formData.featured} onCheckedChange={(checked) => setFormData(prev => ({...prev, featured: checked}))} />
        <Label htmlFor="featured">Feature this product on the homepage</Label>
      </div>
      
       <div className="flex items-center space-x-2">
        <Switch id="inStock" name="inStock" checked={formData.inStock} onCheckedChange={(checked) => setFormData(prev => ({...prev, inStock: checked}))} />
        <Label htmlFor="inStock">Product is in stock</Label>
      </div>

      <p className="text-sm text-center text-muted-foreground">
        Installment plans (6, 9, 12 months) with a 20% advance will be calculated automatically based on the total price.
      </p>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save Changes</Button>
      </div>
    </form>
  );
}

    