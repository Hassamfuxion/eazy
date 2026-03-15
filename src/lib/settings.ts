
'use server';

import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';

export type Banner = {
  id: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  href: string;
};

export type SiteSettings = {
  logoUrl: string;
  logoWidth: number;
  logoHeight: number;
  banners: Banner[];
  tvBannerUrl: string;
  refrigeratorBannerUrl: string;
  plan_6_month_markup: number;
  plan_9_month_markup: number;
  plan_12_month_markup: number;
  advance_percentage: number;
};

const settingsFilePath = path.join(process.cwd(), 'public/data/settings.json');

const defaultSettings: SiteSettings = {
  logoUrl: 'https://i.ibb.co/TBkQmTn0/white.png',
  logoWidth: 140,
  logoHeight: 40,
  banners: [
    {
      id: '1',
      desktopImageUrl: 'https://backend.qistbazaar.pk/public/sliderImages/sliderImage_1754558311071.jpg',
      mobileImageUrl: 'https://backend.qistbazaar.pk/public/sliderImages/sliderImage_1754468775580.jpg',
      href: '/products'
    }
  ],
  tvBannerUrl: 'https://backend.qistbazaar.pk/public/sliderImages/sliderImage_1745829287607.jpg',
  refrigeratorBannerUrl: 'https://placehold.co/1200x400.png',
  plan_6_month_markup: 20,
  plan_9_month_markup: 30,
  plan_12_month_markup: 40,
  advance_percentage: 30,
};

async function readSettingsFromFile(): Promise<SiteSettings> {
    try {
        const fileContent = await fs.readFile(settingsFilePath, 'utf-8');
        // Merge defaults with saved settings to ensure all keys are present
        const savedSettings = JSON.parse(fileContent);
        return { ...defaultSettings, ...savedSettings };
    } catch (error) {
        console.error("Error reading settings file:", error);
        // If file doesn't exist or is invalid, return defaults and try to write them
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            await writeSettingsToFile(defaultSettings);
        }
        return defaultSettings;
    }
}

async function writeSettingsToFile(settings: SiteSettings): Promise<void> {
    try {
        await fs.writeFile(settingsFilePath, JSON.stringify(settings, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing settings file:", error);
        throw new Error("Could not save settings.");
    }
}

export async function getSettings(): Promise<SiteSettings> {
  return await readSettingsFromFile();
}

export async function updateSettings(newSettings: SiteSettings): Promise<SiteSettings> {
    await writeSettingsToFile(newSettings);
    // Revalidate all relevant paths
    revalidatePath('/admin/settings', 'layout');
    revalidatePath('/', 'layout'); // Revalidates layout, which includes header/footer
    revalidatePath('/(..)', 'layout'); // Revalidates everything
    return newSettings;
}
