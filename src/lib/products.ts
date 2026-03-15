
'use server';

import productsData from '@/../public/data/products.json';
import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';

export type InstallmentPlan = {
  advance: number;
  monthly: number;
  total: number;
};

export type InstallmentDetails = {
  [months: number]: InstallmentPlan;
};

export type Product = {
  id: number;
  name: string;
  description: string;
  category: string;
  brand?: string;
  image: string;
  price: number;
  featured?: boolean;
  specifications?: {[key: string]: string} | string;
  inStock?: boolean;
};

const productsFilePath = path.join(process.cwd(), 'public/data/products.json');

async function readProductsFromFile(): Promise<Product[]> {
    try {
        const fileContent = await fs.readFile(productsFilePath, 'utf-8');
        const products: Product[] = JSON.parse(fileContent);
        return products.map(p => ({ ...p, inStock: p.inStock ?? true }));
    } catch (error) {
        console.error("Error reading products file:", error);
        // If the file doesn't exist or is empty, return an empty array
        return [];
    }
}

async function writeProductsToFile(products: Product[]): Promise<void> {
    try {
        await fs.writeFile(productsFilePath, JSON.stringify(products, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing products file:", error);
        throw new Error("Could not save products.");
    }
}


export async function getProducts(options: { featured?: boolean } = {}): Promise<Product[]> {
  const products = await readProductsFromFile();
  if (options.featured) {
    return products.filter(p => p.featured);
  }
  return products;
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const products = await readProductsFromFile();
  return products.find(p => p.id === id);
}

export async function getProductByName(
  name: string
): Promise<Product | undefined> {
  const products = await readProductsFromFile();
  return products.find(p => p.name.toLowerCase() === name.toLowerCase());
}

export async function addProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const products = await readProductsFromFile();
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    const newProduct: Product = { id: newId, ...product };
    const updatedProducts = [...products, newProduct];
    await writeProductsToFile(updatedProducts);
    revalidatePath('/admin/dashboard');
    revalidatePath('/products');
    revalidatePath('/');
    return newProduct;
}

export async function updateProduct(updatedProduct: Product): Promise<Product> {
    const products = await readProductsFromFile();
    const index = products.findIndex(p => p.id === updatedProduct.id);
    if (index === -1) {
        throw new Error("Product not found");
    }
    products[index] = updatedProduct;
    await writeProductsToFile(products);
    revalidatePath('/admin/dashboard');
    revalidatePath(`/products/${updatedProduct.id}`);
    revalidatePath('/products');
    revalidatePath('/');
    return updatedProduct;
}

export async function deleteProduct(productId: number): Promise<void> {
    const products = await readProductsFromFile();
    const updatedProducts = products.filter(p => p.id !== productId);
    await writeProductsToFile(updatedProducts);
    revalidatePath('/admin/dashboard');
    revalidatePath('/products');
    revalidatePath('/');
}
