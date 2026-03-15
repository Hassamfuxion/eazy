
'use server';

import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';

export type Category = {
  id: number;
  name: string;
};

const categoriesFilePath = path.join(process.cwd(), 'public/data/categories.json');

async function readCategoriesFromFile(): Promise<Category[]> {
    try {
        const fileContent = await fs.readFile(categoriesFilePath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            await writeCategoriesToFile([]);
            return [];
        }
        console.error("Error reading categories file:", error);
        return [];
    }
}

async function writeCategoriesToFile(categories: Category[]): Promise<void> {
    try {
        await fs.writeFile(categoriesFilePath, JSON.stringify(categories, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing categories file:", error);
        throw new Error("Could not save categories.");
    }
}

export async function getCategories(): Promise<Category[]> {
  return await readCategoriesFromFile();
}

export async function addCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const categories = await readCategoriesFromFile();
    const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
    const newCategory: Category = { id: newId, ...category };
    const updatedCategories = [...categories, newCategory];
    await writeCategoriesToFile(updatedCategories);
    revalidatePath('/admin/categories');
    revalidatePath('/admin/dashboard');
    return newCategory;
}

export async function updateCategory(updatedCategory: Category): Promise<Category> {
    const categories = await readCategoriesFromFile();
    const index = categories.findIndex(c => c.id === updatedCategory.id);
    if (index === -1) {
        throw new Error("Category not found");
    }
    categories[index] = updatedCategory;
    await writeCategoriesToFile(categories);
    revalidatePath('/admin/categories');
    revalidatePath('/admin/dashboard');
    return updatedCategory;
}


export async function deleteCategory(categoryId: number): Promise<void> {
    const categories = await readCategoriesFromFile();
    const updatedCategories = categories.filter(c => c.id !== categoryId);
    await writeCategoriesToFile(updatedCategories);
    revalidatePath('/admin/categories');
    revalidatePath('/admin/dashboard');
}

    