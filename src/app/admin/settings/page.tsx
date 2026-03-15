
"use client";

import { useEffect, useState, useRef } from "react";
import { useForm, type SubmitHandler, useFieldArray, type UseFormRegister, type UseFormGetValues, type UseFormSetValue } from "react-hook-form";
import { getSettings, updateSettings, type SiteSettings } from "@/lib/settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, PlusCircle, Trash2 } from "lucide-react";
import Image from "next/image";

function ImageManager({ register, getValues, setValue, name, label }: { register: UseFormRegister<SiteSettings>, getValues: UseFormGetValues<SiteSettings>, setValue: UseFormSetValue<SiteSettings>, name: `banners.${number}.desktopImageUrl` | `banners.${number}.mobileImageUrl` | 'logoUrl' | 'tvBannerUrl' | 'refrigeratorBannerUrl', label: string }) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

      if (!response.ok) throw new Error('Upload failed');
      
      const { path } = await response.json();
      setValue(name, path); // Update form state with the new path
    } catch (error) {
      console.error("Failed to upload image:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const imageUrl = getValues(name);

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {imageUrl && (
        <div className="relative w-full h-48 bg-muted rounded-md mb-2">
          <Image src={imageUrl} alt="Preview" fill objectFit="contain" className="rounded-md" unoptimized/>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Input 
            {...register(name)}
            placeholder="https://example.com/image.png"
        />
        <input 
            type="file" 
            className="sr-only" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
        />
        <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
            {isUploading ? <LoaderCircle className="h-4 w-4 animate-spin"/> : 'Upload'}
        </Button>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset, formState: { isSubmitting }, control, getValues, setValue } = useForm<SiteSettings>({
      defaultValues: {
          banners: []
      }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "banners",
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        const settings = await getSettings();
        reset(settings);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load settings.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, [reset, toast]);

  const onSubmit: SubmitHandler<SiteSettings> = async (data) => {
    try {
      // Ensure numeric values are stored as numbers
      const parsedData = {
        ...data,
        logoWidth: Number(data.logoWidth),
        logoHeight: Number(data.logoHeight),
        plan_6_month_markup: Number(data.plan_6_month_markup),
        plan_9_month_markup: Number(data.plan_9_month_markup),
        plan_12_month_markup: Number(data.plan_12_month_markup),
        advance_percentage: Number(data.advance_percentage),
        banners: data.banners.map(b => ({
            ...b,
            id: b.id || `banner-${Date.now()}-${Math.random()}`
        }))
      };

      await updateSettings(parsedData);
      toast({
        title: "Success!",
        description: "Your settings have been updated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
        <div>
             <h1 className="text-3xl font-bold mb-6">Site Settings</h1>
             <div className="space-y-8">
                 <Card>
                    <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                 </Card>
                 <Card>
                    <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                 </Card>
             </div>
        </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Site Settings</h1>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
          Save Changes
        </Button>
      </div>
      
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Hero Banners</CardTitle>
                <CardDescription>Manage the slides for the main homepage banner.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {fields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <h4 className="font-semibold">Slide {index + 1}</h4>
                        
                        <ImageManager register={register} getValues={getValues} setValue={setValue} name={`banners.${index}.desktopImageUrl`} label="Desktop Image URL / Upload" />
                        <ImageManager register={register} getValues={getValues} setValue={setValue} name={`banners.${index}.mobileImageUrl`} label="Mobile Image URL / Upload" />
                        
                        <div className="space-y-2">
                           <Label htmlFor={`banners.${index}.href`}>Link URL</Label>
                           <Input {...register(`banners.${index}.href`)} placeholder="/products" />
                        </div>
                        
                        <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2" onClick={() => remove(index)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove Slide</span>
                        </Button>
                    </div>
                ))}

                 <Button type="button" variant="outline" onClick={() => append({ id: '', desktopImageUrl: '', mobileImageUrl: '', href: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Banner Slide
                 </Button>

              </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Installment Plan Settings</CardTitle>
                    <CardDescription>Configure the markup percentages for your installment plans.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="plan_6_month_markup">6-Month Plan Markup (%)</Label>
                        <Input id="plan_6_month_markup" type="number" {...register("plan_6_month_markup", { required: true, valueAsNumber: true })} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="plan_9_month_markup">9-Month Plan Markup (%)</Label>
                        <Input id="plan_9_month_markup" type="number" {...register("plan_9_month_markup", { required: true, valueAsNumber: true })} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="plan_12_month_markup">12-Month Plan Markup (%)</Label>
                        <Input id="plan_12_month_markup" type="number" {...register("plan_12_month_markup", { required: true, valueAsNumber: true })} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="advance_percentage">Advance Payment (%)</Label>
                        <Input id="advance_percentage" type="number" {...register("advance_percentage", { required: true, valueAsNumber: true })} />
                    </div>
                </div>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-1 space-y-8 sticky top-24">
            <Card>
                <CardHeader>
                <CardTitle>Branding</CardTitle>
                <CardDescription>Manage your logo.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <ImageManager register={register} getValues={getValues} setValue={setValue} name="logoUrl" label="Logo Image" />
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                        <Label htmlFor="logoWidth">Logo Width (px)</Label>
                        <Input id="logoWidth" type="number" {...register("logoWidth", { required: true, valueAsNumber: true })} />
                        </div>
                        <div className="space-y-2">
                        <Label htmlFor="logoHeight">Logo Height (px)</Label>
                        <Input id="logoHeight" type="number" {...register("logoHeight", { required: true, valueAsNumber: true })} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Promotional Banners</CardTitle>
                    <CardDescription>Manage static promotional banners.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <ImageManager register={register} getValues={getValues} setValue={setValue} name="tvBannerUrl" label="TV Promo Banner"/>
                     <ImageManager register={register} getValues={getValues} setValue={setValue} name="refrigeratorBannerUrl" label="Refrigerator Promo Banner"/>
                </CardContent>
            </Card>
        </div>
      </div>
    </form>
  );
}
