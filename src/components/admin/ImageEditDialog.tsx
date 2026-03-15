
"use client";

import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Image from "next/image";
import { LoaderCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type ImageEditDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newImageUrl: string) => void;
  productName?: string;
  currentImageUrl?: string;
};

export function ImageEditDialog({ isOpen, onClose, onSave, productName, currentImageUrl }: ImageEditDialogProps) {
  const { toast } = useToast();
  const [imageSource, setImageSource] = useState<'upload' | 'url'>('upload');
  const [imageUrl, setImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && currentImageUrl) {
        setImageUrl(currentImageUrl);
        if (currentImageUrl.startsWith('/uploads/')) {
            setImageSource('upload');
        } else {
            setImageSource('url');
        }
    }
  }, [isOpen, currentImageUrl]);
  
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
        throw new Error('Image upload failed');
      }

      const { path } = await response.json();
      setImageUrl(path);
      toast({ title: "Upload successful", description: "Click 'Save Changes' to apply the new image." });
    } catch (error) {
      console.error("Failed to upload image:", error);
      toast({ title: "Upload Failed", description: "There was an error uploading your image.", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveClick = () => {
    if (!imageUrl) {
        toast({ title: "No Image", description: "Please upload an image or provide a URL.", variant: "destructive" });
        return;
    }
    onSave(imageUrl);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Edit Image</DialogTitle>
          <DialogDescription>Update the product image for <strong>{productName}</strong>.</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
            <div className="relative w-full h-48 bg-muted rounded-md flex items-center justify-center">
                 {isUploading ? (
                  <LoaderCircle className="w-8 h-8 animate-spin" />
                ) : (
                  imageUrl && <Image src={imageUrl} alt="Product image preview" layout="fill" objectFit="contain" className="rounded-md" unoptimized />
                )}
            </div>

            <RadioGroup value={imageSource} onValueChange={(value) => setImageSource(value as 'upload' | 'url')} className="flex gap-4">
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="upload" id="img-upload" />
                    <Label htmlFor="img-upload">Upload Image</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="url" id="img-url" />
                    <Label htmlFor="img-url">Image URL</Label>
                </div>
            </RadioGroup>

             {imageSource === 'upload' ? (
                 <div className="w-full">
                    <Input id="image-upload-file" name="image-upload-file" type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} className="sr-only" disabled={isUploading} />
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="w-full">
                        {isUploading ? "Uploading..." : "Choose File to Upload"}
                    </Button>
                 </div>
              ) : (
                  <div className="w-full">
                     <Label htmlFor="image-url-input" className="sr-only">Image URL</Label>
                     <Input 
                        id="image-url-input" 
                        type="url" 
                        placeholder="https://example.com/image.png" 
                        value={imageUrl} 
                        onChange={(e) => setImageUrl(e.target.value)} 
                      />
                  </div>
              )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={handleSaveClick} disabled={isUploading}>
            {isUploading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
