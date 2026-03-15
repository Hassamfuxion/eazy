
'use server';

import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';

export type Brand = {
  id: number;
  name: string;
  image: string;
};

const brandsFilePath = path.join(process.cwd(), 'public/data/brands.json');

async function readBrandsFromFile(): Promise<Brand[]> {
    try {
        const fileContent = await fs.readFile(brandsFilePath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        console.error("Error reading brands file:", error);
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            await writeBrandsToFile([]);
            return [];
        }
        return [];
    }
}

async function writeBrandsToFile(brands: Brand[]): Promise<void> {
    try {
        await fs.writeFile(brandsFilePath, JSON.stringify(brands, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing brands file:", error);
        throw new Error("Could not save brands.");
    }
}

export async function getBrands(): Promise<Brand[]> {
  return await readBrandsFromFile();
}

export async function addBrand(brand: Omit<Brand, 'id'>): Promise<Brand> {
    const brands = await readBrandsFromFile();
    const newId = brands.length > 0 ? Math.max(...brands.map(c => c.id)) + 1 : 1;
    const newBrand: Brand = { id: newId, ...brand };
    const updatedBrands = [...brands, newBrand];
    await writeBrandsToFile(updatedBrands);
    revalidatePath('/admin/brands');
    revalidatePath('/', 'layout'); // Revalidate layout for header
    return newBrand;
}

export async function updateBrand(updatedBrand: Brand): Promise<Brand> {
    const brands = await readBrandsFromFile();
    const index = brands.findIndex(c => c.id === updatedBrand.id);
    if (index === -1) {
        throw new Error("Brand not found");
    }
    brands[index] = updatedBrand;
    await writeBrandsToFile(brands);
    revalidatePath('/admin/brands');
    revalidatePath('/', 'layout'); // Revalidate layout for header
    return updatedBrand;
}


export async function deleteBrand(brandId: number): Promise<void> {
    const brands = await readBrandsFromFile();
    const updatedBrands = brands.filter(c => c.id !== brandId);
    await writeBrandsToFile(updatedBrands);
    revalidatePath('/admin/brands');
    revalidatePath('/', 'layout'); // Revalidate layout for header
}

    